"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAuth, useConfig, useNav, useTheme } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";

import {
  clearBlockDeleteHighlight,
  executeDeleteBlockRow,
  getCurrentCollectionSlug,
  hasOpenPayloadConfirmationModal,
  insertDictatedText,
  resolveBlockForDeletion,
  searchEntitiesByName,
  triggerAddBlockAction,
  triggerAddPhotoAction,
  triggerCreateNewInContextAction,
  triggerDocControlAction,
  triggerNotificationsAction,
  triggerPayloadConfirmationModal,
  triggerPreviewAction,
  triggerSaveAction,
  type BlockDeleteCandidate,
  type EntitySearchMatch,
} from "@/payload/lib/voiceActions";
import {
  parseConfirmationResponse,
  parseVoiceCommand,
  VOICE_COMMAND_SUGGESTIONS,
  type SearchableCollectionSlug,
} from "@/payload/lib/voiceCommands";

type SpeechRecognitionAlternativeLike = {
  transcript: string;
  confidence: number;
};

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
};

type SpeechRecognitionResultListLike = {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
};

type SpeechRecognitionEventLike = Event & {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
};

type SpeechRecognitionErrorEventLike = Event & {
  error: string;
  message?: string;
};

type SpeechRecognitionLike = EventTarget & {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type WindowWithSpeech = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

type FeedbackState = {
  tone: "success" | "info" | "error";
  text: string;
  heard?: string;
  showHelpAction?: boolean;
};

export type VoiceCommandContextValue = {
  panelOpen: boolean;
  listening: boolean;
  micLocked: boolean;
  togglePanel: () => void;
};

const VoiceCommandContext = createContext<VoiceCommandContextValue>({
  panelOpen: false,
  listening: false,
  micLocked: false,
  togglePanel: () => {},
});

export function useVoiceCommands(): VoiceCommandContextValue {
  return useContext(VoiceCommandContext);
}

const FAB_STORAGE_KEY = "gh_voice_fab_enabled";
const LOCK_IDLE_MS = 30_000;
const subscribeNoop = () => () => {};

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function readFabPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(FAB_STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

function isEditableElement(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el.closest(".gh-voice-ui")) return false;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    return !el.readOnly && !el.disabled;
  }
  return el.isContentEditable || Boolean(el.closest("[contenteditable='true']"));
}

function MicIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

function LockIcon({ locked, size = 16 }: { locked: boolean; size?: number }) {
  return locked ? (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
    </svg>
  );
}

/**
 * Root-level persistent Voice Command Provider mounted in `admin.components.providers`.
 *
 * Mounting at the admin layout root ensures hands-free Lock-on mode persists
 * seamlessly across Payload page navigations (e.g. Dashboard -> Lives Changed
 * -> New Story) without unmounting or stranding an active SpeechRecognition
 * instance.
 */
export default function VoiceCommandProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const { config } = useConfig();
  const { theme, setTheme } = useTheme();
  const { navOpen, setNavOpen } = useNav();
  const router = useRouter();

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const speechSupported = useSyncExternalStore(
    subscribeNoop,
    () => getSpeechRecognitionCtor() !== null,
    () => false,
  );

  const [panelOpen, setPanelOpen] = useState(false);
  const [fabEnabled, setFabEnabled] = useState<boolean>(() => readFabPreference());
  const [listening, setListening] = useState(false);
  const [micLocked, setMicLocked] = useState(false);
  const [lockPausedForGesture, setLockPausedForGesture] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [typedCommand, setTypedCommand] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BlockDeleteCandidate | null>(null);
  const [searchMatches, setSearchMatches] = useState<{
    query: string;
    items: EntitySearchMatch[];
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const sessionIdRef = useRef(0);
  const lastProcessedIndexRef = useRef(-1);
  const latestInterimRef = useRef("");
  const micLockedRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const consecutiveAutoFailuresRef = useRef(0);
  const feedbackTimerRef = useRef<number | null>(null);
  const lastEditableRef = useRef<HTMLElement | null>(null);
  const activeBlockRowRef = useRef<HTMLElement | null>(null);
  const pendingDeleteRef = useRef<BlockDeleteCandidate | null>(null);
  const startSessionRef = useRef<(opts: { locked: boolean; isAutoRestart?: boolean }) => void>(
    () => {},
  );
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const apiRoot = config.routes.api.replace(/\/$/, "");

  const showFeedback = useCallback(
    (next: FeedbackState, durationMs = 4000) => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setFeedback(next);
      feedbackTimerRef.current = window.setTimeout(() => {
        feedbackTimerRef.current = null;
        setFeedback(null);
      }, durationMs);
    },
    [],
  );

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  /**
   * Detaches all listeners and stops any active SpeechRecognition instance.
   * Incrementing `sessionIdRef` guarantees late browser events from an old
   * instance can never mutate state or trigger a stale restart.
   */
  const stopCurrentRecognition = useCallback(() => {
    sessionIdRef.current += 1;
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onstart = null;
      recognition.onspeechstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        try {
          recognition.stop();
        } catch {
          // Ignore errors if already stopped.
        }
      }
    }

    lastProcessedIndexRef.current = -1;
    latestInterimRef.current = "";
    setListening(false);
    setInterimTranscript("");
  }, []);

  const unlockAndStop = useCallback(
    (silent = false, reasonMessage?: string) => {
      micLockedRef.current = false;
      setMicLocked(false);
      setLockPausedForGesture(false);
      consecutiveAutoFailuresRef.current = 0;
      clearIdleTimer();
      stopCurrentRecognition();

      if (!silent && reasonMessage) {
        showFeedback({ tone: "info", text: reasonMessage }, 3500);
      }
    },
    [clearIdleTimer, showFeedback, stopCurrentRecognition],
  );

  const scheduleSilentIdleTimeout = useCallback(() => {
    clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      if (micLockedRef.current) {
        unlockAndStop(false, "Mic turned off after inactivity.");
      }
    }, LOCK_IDLE_MS);
  }, [clearIdleTimer, unlockAndStop]);

  const clearPendingDelete = useCallback(() => {
    const current = pendingDeleteRef.current;
    clearBlockDeleteHighlight(current?.kind === "single" ? current.rowEl : null);
    pendingDeleteRef.current = null;
    setPendingDelete(null);
  }, []);

  const confirmPendingDelete = useCallback(() => {
    const candidate = pendingDeleteRef.current;
    if (!candidate) return;
    pendingDeleteRef.current = null;
    setPendingDelete(null);
    const result = executeDeleteBlockRow(candidate);
    if (
      result.ok &&
      (candidate.kind === "all" || activeBlockRowRef.current === candidate.rowEl)
    ) {
      activeBlockRowRef.current = null;
    }
    showFeedback({
      tone: result.ok ? "success" : "error",
      text: result.message,
    });
  }, [showFeedback]);

  const navigateAdmin = useCallback(
    (path: string, external?: boolean) => {
      if (external) {
        window.open(path, "_blank", "noopener,noreferrer");
        return;
      }
      const adminPath: `/${string}` = path.startsWith("/")
        ? (path as `/${string}`)
        : `/${path}`;
      const targetURL = formatAdminURL({
        adminRoute: config.routes.admin,
        serverURL: config.serverURL,
        path: adminPath,
      });
      router.push(targetURL);
    },
    [config.routes.admin, config.serverURL, router],
  );

  const handleOpenEntity = useCallback(
    async (
      query: string,
      collectionHint: SearchableCollectionSlug | undefined,
      heard: string,
    ) => {
      showFeedback(
        {
          tone: "info",
          heard,
          text: `Searching for "${query}"...`,
        },
        2500,
      );

      const currentSlug = getCurrentCollectionSlug(
        window.location.pathname,
        config.routes.admin,
      );
      const matches = await searchEntitiesByName(apiRoot, query, {
        collectionHint,
        currentCollectionSlug: currentSlug,
      });

      if (matches.length === 0) {
        setSearchMatches(null);
        showFeedback(
          {
            tone: "info",
            heard,
            text: `Couldn't find "${query}" in Stories, Events, Pages, News & Support, or Common Questions.`,
          },
          5000,
        );
        return;
      }

      const lowerQuery = query.toLowerCase();
      const topIsExact =
        matches.length > 1 &&
        matches[0].title.toLowerCase() === lowerQuery &&
        matches[1].title.toLowerCase() !== lowerQuery;

      if (matches.length === 1 || topIsExact) {
        const chosen = matches[0];
        setSearchMatches(null);
        setPanelOpen(false);
        navigateAdmin(chosen.path);
        showFeedback({
          tone: "success",
          heard,
          text: `Opening "${chosen.title}" (${chosen.collectionLabel})...`,
        });
        return;
      }

      setSearchMatches({ query, items: matches });
      setPanelOpen(false);
      showFeedback(
        {
          tone: "info",
          heard,
          text: `Found ${matches.length} matches for "${query}" — tap one to open.`,
        },
        4500,
      );
    },
    [apiRoot, config.routes.admin, navigateAdmin, showFeedback],
  );

  const executeTranscript = useCallback(
    (rawTranscript: string) => {
      const cleaned = rawTranscript.trim();
      if (!cleaned) return;

      if (micLockedRef.current) {
        scheduleSilentIdleTimeout();
      }

      // If a destructive block deletion is awaiting confirmation, check yes/no first.
      if (pendingDeleteRef.current) {
        const decision = parseConfirmationResponse(cleaned);
        if (decision === "confirm") {
          confirmPendingDelete();
          return;
        }
        if (decision === "cancel") {
          clearPendingDelete();
          showFeedback({
            tone: "info",
            heard: cleaned,
            text: "Canceled block removal.",
          });
          return;
        }
        clearPendingDelete();
      }

      // If a Payload system confirmation modal is open (e.g. "Leave without saving?"
      // or document delete confirmation), let the user answer it by voice.
      if (hasOpenPayloadConfirmationModal()) {
        const decision = parseConfirmationResponse(cleaned);
        if (decision) {
          const result = triggerPayloadConfirmationModal(decision);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
      }

      const command = parseVoiceCommand(cleaned);
      if (!command) {
        showFeedback(
          {
            tone: "error",
            heard: cleaned,
            text: `Didn't recognize "${cleaned}".`,
            showHelpAction: true,
          },
          5500,
        );
        return;
      }

      setSearchMatches(null);

      switch (command.type) {
        case "mic-lock": {
          if (command.action === "unlock") {
            unlockAndStop(false, "Voice mic unlocked.");
          } else {
            if (!speechSupported) {
              setPanelOpen(true);
              showFeedback({
                tone: "info",
                heard: cleaned,
                text: "Hands-free lock requires browser speech recognition.",
              });
              return;
            }
            micLockedRef.current = true;
            setMicLocked(true);
            setLockPausedForGesture(false);
            consecutiveAutoFailuresRef.current = 0;
            scheduleSilentIdleTimeout();
            showFeedback({
              tone: "success",
              heard: cleaned,
              text: 'Mic locked on. Say "Stop listening" to turn off.',
            });
            // Wait briefly so Chrome releases any previous single-shot audio stream
            // before opening the new continuous session.
            stopCurrentRecognition();
            restartTimerRef.current = window.setTimeout(() => {
              restartTimerRef.current = null;
              if (micLockedRef.current && !document.hidden) {
                startSessionRef.current({ locked: true, isAutoRestart: true });
              }
            }, 180);
          }
          return;
        }
        case "navigate": {
          navigateAdmin(command.path, command.external);
          setPanelOpen(false);
          showFeedback({
            tone: "success",
            heard: cleaned,
            text: `Opening ${command.label}...`,
          });
          return;
        }
        case "open-entity": {
          void handleOpenEntity(command.query, command.collectionHint, cleaned);
          return;
        }
        case "go-back": {
          setPanelOpen(false);
          router.back();
          showFeedback({
            tone: "success",
            heard: cleaned,
            text: "Going back to previous page...",
          });
          return;
        }
        case "notifications": {
          const result = triggerNotificationsAction(command.target);
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "save": {
          const result = triggerSaveAction(command.mode);
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "doc-control": {
          const result = triggerDocControlAction(command.control);
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          if (result.ok) {
            window.setTimeout(() => {
              if (hasOpenPayloadConfirmationModal()) {
                showFeedback(
                  {
                    tone: "info",
                    text: 'Say "Yes" / "Leave" to confirm, or "Stay" / "No" to keep editing.',
                  },
                  5000,
                );
              }
            }, 140);
          }
          return;
        }
        case "add-block": {
          const result = triggerAddBlockAction(command.blockType, (mountedRow) => {
            activeBlockRowRef.current = mountedRow;
          });
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "delete-block": {
          const resolved = resolveBlockForDeletion(
            command.target,
            activeBlockRowRef.current,
          );
          if ("error" in resolved) {
            showFeedback({
              tone: "info",
              heard: cleaned,
              text: resolved.error,
            });
            return;
          }
          pendingDeleteRef.current = resolved.candidate;
          setPendingDelete(resolved.candidate);
          setPanelOpen(false);
          return;
        }
        case "add-photo": {
          const result = triggerAddPhotoAction(command.mode);
          if (result.fallbackNavigatePath) {
            navigateAdmin(result.fallbackNavigatePath);
          }
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "create-current": {
          const result = triggerCreateNewInContextAction(
            window.location.pathname,
            config.routes.admin,
          );
          if (result.fallbackNavigatePath) {
            navigateAdmin(result.fallbackNavigatePath);
          }
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "preview": {
          const result = triggerPreviewAction();
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "theme": {
          const nextTheme =
            command.target === "toggle"
              ? theme === "dark"
                ? "light"
                : "dark"
              : command.target;
          setTheme(nextTheme);
          showFeedback({
            tone: "success",
            heard: cleaned,
            text: `Switched to ${nextTheme} theme.`,
          });
          return;
        }
        case "nav": {
          const nextOpen =
            command.target === "toggle" ? !navOpen : command.target === "open";
          setNavOpen(nextOpen);
          showFeedback({
            tone: "success",
            heard: cleaned,
            text: nextOpen ? "Opened sidebar menu." : "Closed sidebar menu.",
          });
          return;
        }
        case "dictate": {
          const result = insertDictatedText(command.text, lastEditableRef.current);
          if (result.ok) setPanelOpen(false);
          showFeedback({
            tone: result.ok ? "success" : "info",
            heard: cleaned,
            text: result.message,
          });
          return;
        }
        case "help": {
          setPanelOpen(true);
          showFeedback({
            tone: "info",
            heard: cleaned,
            text: "Showing available voice commands.",
          });
          return;
        }
      }
    },
    [
      clearPendingDelete,
      config.routes.admin,
      confirmPendingDelete,
      handleOpenEntity,
      navigateAdmin,
      navOpen,
      router,
      scheduleSilentIdleTimeout,
      setNavOpen,
      setTheme,
      showFeedback,
      speechSupported,
      stopCurrentRecognition,
      theme,
      unlockAndStop,
    ],
  );

  const startRecognitionSession = useCallback(
    ({ locked, isAutoRestart = false }: { locked: boolean; isAutoRestart?: boolean }) => {
      if (typeof window !== "undefined" && !window.isSecureContext) {
        unlockAndStop(true);
        setPanelOpen(true);
        showFeedback(
          {
            tone: "error",
            text: "Microphone requires HTTPS on smartphones. Use the command box below with your keyboard mic.",
          },
          6000,
        );
        return;
      }

      const SpeechCtor = getSpeechRecognitionCtor();
      if (!SpeechCtor) {
        unlockAndStop(true);
        setPanelOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 60);
        showFeedback(
          {
            tone: "info",
            text: "Browser speech recognition isn't supported here — tap the box and use your keyboard mic.",
          },
          5500,
        );
        return;
      }

      // Tear down any existing session cleanly before starting a fresh one.
      stopCurrentRecognition();

      const sessionId = sessionIdRef.current;
      const recognition = new SpeechCtor();
      // Keep the mic continuously open while locked on so multiple commands flow
      // smoothly without stopping/restarting between utterances.
      recognition.continuous = locked;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang =
        typeof navigator !== "undefined" && navigator.language
          ? navigator.language
          : "en-US";

      lastProcessedIndexRef.current = -1;
      latestInterimRef.current = "";

      recognition.onstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        consecutiveAutoFailuresRef.current = 0;
        setLockPausedForGesture(false);
        setListening(true);
      };

      recognition.onspeechstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        if (micLockedRef.current) {
          scheduleSilentIdleTimeout();
        }
      };

      recognition.onresult = (event) => {
        if (sessionIdRef.current !== sessionId) return;

        const startIdx = Math.max(
          event.resultIndex ?? 0,
          lastProcessedIndexRef.current + 1,
        );
        let interimText = "";
        const finalsToRun: string[] = [];

        for (let i = startIdx; i < event.results.length; i += 1) {
          const result = event.results[i];
          const transcript = (result?.[0]?.transcript ?? "").trim();
          if (!transcript) continue;

          if (result.isFinal) {
            lastProcessedIndexRef.current = i;
            finalsToRun.push(transcript);
          } else {
            interimText = interimText ? `${interimText} ${transcript}` : transcript;
          }
        }

        if (micLockedRef.current && (interimText || finalsToRun.length > 0)) {
          scheduleSilentIdleTimeout();
        }

        latestInterimRef.current = interimText;
        setInterimTranscript(interimText);

        if (finalsToRun.length > 0) {
          latestInterimRef.current = "";
          setInterimTranscript("");

          // In single-shot mode, stop the mic right after executing the utterance.
          if (!micLockedRef.current) {
            stopCurrentRecognition();
          }

          for (const phrase of finalsToRun) {
            executeTranscript(phrase);
            // If the command unlocked the mic ("stop listening"), stop processing further phrases.
            if (locked && !micLockedRef.current) break;
          }
        }
      };

      recognition.onerror = (event) => {
        if (sessionIdRef.current !== sessionId) return;

        setListening(false);
        setInterimTranscript("");
        latestInterimRef.current = "";

        if (event.error === "aborted") return;

        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          if (isAutoRestart && micLockedRef.current) {
            setLockPausedForGesture(true);
            return;
          }
          unlockAndStop(true);
          showFeedback(
            {
              tone: "error",
              text: "Microphone permission was denied. Allow mic access in your browser settings to use voice commands.",
            },
            6000,
          );
          return;
        }

        if (event.error === "no-speech") {
          // Silence while locked is normal — onend will silently re-arm until the 30s idle timer fires.
          if (micLockedRef.current) return;
          showFeedback(
            {
              tone: "info",
              text: "No speech detected. Tap the mic and try again.",
            },
            3500,
          );
          return;
        }

        if (event.error === "audio-capture") {
          unlockAndStop(true);
          showFeedback(
            {
              tone: "error",
              text: "No microphone was found on this device.",
            },
            4500,
          );
          return;
        }

        if (micLockedRef.current) {
          consecutiveAutoFailuresRef.current += 1;
          if (consecutiveAutoFailuresRef.current >= 3) {
            setLockPausedForGesture(true);
          }
          return;
        }

        showFeedback(
          {
            tone: "error",
            text: `Voice recognition error (${event.error}). Try again or use the command box.`,
          },
          4500,
        );
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== sessionId) return;

        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        setListening(false);

        const leftover = latestInterimRef.current.trim();
        latestInterimRef.current = "";
        setInterimTranscript("");
        if (leftover) {
          executeTranscript(leftover);
        }

        // If still locked on and the browser ended the continuous session (e.g. Safari or Chrome timeout),
        // smoothly restart listening until the silent 30-second idle timer expires.
        if (micLockedRef.current && !document.hidden) {
          if (consecutiveAutoFailuresRef.current >= 3) {
            setLockPausedForGesture(true);
            return;
          }
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (
              sessionIdRef.current === sessionId &&
              micLockedRef.current &&
              !document.hidden
            ) {
              startSessionRef.current({ locked: true, isAutoRestart: true });
            }
          }, 250);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        if (sessionIdRef.current !== sessionId) return;
        recognitionRef.current = null;
        setListening(false);
        if (isAutoRestart && micLockedRef.current) {
          setLockPausedForGesture(true);
          return;
        }
        if (locked) {
          unlockAndStop(true);
        }
        showFeedback(
          {
            tone: "error",
            text: "Could not start microphone. Please try tapping again.",
          },
          4000,
        );
      }
    },
    [
      executeTranscript,
      scheduleSilentIdleTimeout,
      showFeedback,
      stopCurrentRecognition,
      unlockAndStop,
    ],
  );

  useEffect(() => {
    startSessionRef.current = startRecognitionSession;
  }, [startRecognitionSession]);

  const handleMicTap = useCallback(() => {
    if (lockPausedForGesture && micLockedRef.current) {
      consecutiveAutoFailuresRef.current = 0;
      scheduleSilentIdleTimeout();
      setLockPausedForGesture(false);
      startRecognitionSession({ locked: true, isAutoRestart: false });
      return;
    }

    if (listening || micLockedRef.current) {
      unlockAndStop(false, micLockedRef.current ? "Mic unlocked." : undefined);
      return;
    }

    startRecognitionSession({ locked: false, isAutoRestart: false });
  }, [
    listening,
    lockPausedForGesture,
    scheduleSilentIdleTimeout,
    startRecognitionSession,
    unlockAndStop,
  ]);

  const toggleMicLock = useCallback(() => {
    if (micLockedRef.current) {
      unlockAndStop(false, "Mic unlocked.");
      return;
    }

    if (!speechSupported) {
      setPanelOpen(true);
      window.setTimeout(() => inputRef.current?.focus(), 60);
      showFeedback(
        {
          tone: "info",
          text: "Browser speech recognition isn't supported here — tap the box and use your keyboard mic.",
        },
        5500,
      );
      return;
    }

    const hadActiveRecognition = Boolean(recognitionRef.current);
    micLockedRef.current = true;
    setMicLocked(true);
    setLockPausedForGesture(false);
    consecutiveAutoFailuresRef.current = 0;
    scheduleSilentIdleTimeout();
    showFeedback(
      {
        tone: "success",
        text: 'Mic locked on. Say "Stop listening" to turn off.',
      },
      3000,
    );
    if (hadActiveRecognition) {
      // Allow the browser to finish closing the previous stream before reopening continuously.
      stopCurrentRecognition();
      restartTimerRef.current = window.setTimeout(() => {
        restartTimerRef.current = null;
        if (micLockedRef.current && !document.hidden) {
          startSessionRef.current({ locked: true, isAutoRestart: true });
        }
      }, 180);
    } else {
      // Start synchronously inside the user's tap gesture when idle.
      startRecognitionSession({ locked: true, isAutoRestart: false });
    }
  }, [
    scheduleSilentIdleTimeout,
    showFeedback,
    speechSupported,
    startRecognitionSession,
    stopCurrentRecognition,
    unlockAndStop,
  ]);

  // Never keep the mic locked on if the user switches apps or locks their phone screen.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && (micLockedRef.current || recognitionRef.current)) {
        unlockAndStop(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [unlockAndStop]);

  // Remember the most recently focused editable field AND active content block row
  // so "dictate ..." and "delete block" act on the exact item the editor is working on.
  useEffect(() => {
    const recordTargetContext = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      if (target.closest(".gh-voice-ui")) return;

      if (isEditableElement(target)) {
        lastEditableRef.current = target;
      }

      const row = target.closest<HTMLElement>(".array-field__row");
      if (row) {
        activeBlockRowRef.current = row;
      }
    };

    const onFocusIn = (event: FocusEvent) => recordTargetContext(event.target);
    const onPointerDown = (event: PointerEvent) => recordTargetContext(event.target);

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, []);

  // Close the voice drawer on outside click or Escape.
  useEffect(() => {
    if (!panelOpen && !pendingDelete && !searchMatches) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!panelOpen) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (
        target.closest(".gh-voice-header-wrap") ||
        target.closest(".gh-voice-dock") ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      setPanelOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (pendingDeleteRef.current) {
        clearPendingDelete();
      } else if (searchMatches) {
        setSearchMatches(null);
      } else if (listening || micLockedRef.current) {
        unlockAndStop(true);
      } else if (panelOpen) {
        setPanelOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [clearPendingDelete, listening, panelOpen, pendingDelete, searchMatches, unlockAndStop]);

  // Clean up recognition, timers, and highlights on unmount.
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      clearIdleTimer();
      const currentPending = pendingDeleteRef.current;
      clearBlockDeleteHighlight(
        currentPending?.kind === "single" ? currentPending.rowEl : null,
      );
      stopCurrentRecognition();
    };
  }, [clearIdleTimer, stopCurrentRecognition]);

  const togglePanel = useCallback(() => {
    setPanelOpen((prev) => !prev);
  }, []);

  const contextValue = useMemo<VoiceCommandContextValue>(
    () => ({
      panelOpen,
      listening,
      micLocked,
      togglePanel,
    }),
    [listening, micLocked, panelOpen, togglePanel],
  );

  const toggleFabPreference = () => {
    const next = !fabEnabled;
    setFabEnabled(next);
    try {
      window.localStorage.setItem(FAB_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage errors in restricted environments.
    }
  };

  const handleTypedSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = typedCommand.trim();
    if (!value) return;
    setTypedCommand("");
    executeTranscript(value);
  };

  const showListeningBar = listening || micLocked;

  const portalContent =
    user && isClient
      ? createPortal(
          <div className="gh-voice-ui" aria-live="polite">
            {/* Centered confirmation modal for destructive actions (e.g. Delete Block) */}
            {pendingDelete && (
              <div
                className="gh-voice-confirm-backdrop"
                role="presentation"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) {
                    clearPendingDelete();
                    showFeedback({ tone: "info", text: "Canceled block removal." });
                  }
                }}
              >
                <div
                  className="gh-voice-confirm"
                  role="alertdialog"
                  aria-modal="true"
                  aria-label={`Confirm removing ${pendingDelete.label}`}
                >
                  <div className="gh-voice-confirm__copy">
                    <strong>Remove {pendingDelete.label}?</strong>
                    <span>Say “Yes” / “Confirm” or tap below.</span>
                  </div>
                  <div className="gh-voice-confirm__actions">
                    <button
                      type="button"
                      className="gh-voice-confirm__cancel"
                      onClick={() => {
                        clearPendingDelete();
                        showFeedback({ tone: "info", text: "Canceled block removal." });
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="gh-voice-confirm__danger"
                      onClick={confirmPendingDelete}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Multi-match picker for "Open [name/event]" */}
            {searchMatches && !pendingDelete && (
              <div
                className="gh-voice-matches"
                role="dialog"
                aria-label={`Search results for ${searchMatches.query}`}
              >
                <div className="gh-voice-matches__header">
                  <strong>Matches for “{searchMatches.query}”</strong>
                  <button
                    type="button"
                    className="gh-voice-toast__close"
                    onClick={() => setSearchMatches(null)}
                    aria-label="Close matches"
                  >
                    ×
                  </button>
                </div>
                <div className="gh-voice-matches__list">
                  {searchMatches.items.map((item) => (
                    <button
                      key={`${item.collectionSlug}-${String(item.id)}`}
                      type="button"
                      className="gh-voice-match-item"
                      onClick={() => {
                        setSearchMatches(null);
                        navigateAdmin(item.path);
                        showFeedback({
                          tone: "success",
                          text: `Opening "${item.title}"...`,
                        });
                      }}
                    >
                      <span className="gh-voice-match-item__title">{item.title}</span>
                      <span className="gh-voice-match-item__badge">
                        {item.collectionLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Post-command feedback toast */}
            {feedback && !pendingDelete && (
              <div
                className={`gh-voice-toast gh-voice-toast--${feedback.tone}`}
                role="status"
              >
                <div className="gh-voice-toast__body">
                  {feedback.heard && (
                    <span className="gh-voice-toast__heard">“{feedback.heard}”</span>
                  )}
                  <span className="gh-voice-toast__text">{feedback.text}</span>
                </div>
                {feedback.showHelpAction && (
                  <button
                    type="button"
                    className="gh-voice-toast__action"
                    onClick={() => {
                      setFeedback(null);
                      setPanelOpen(true);
                    }}
                  >
                    Commands
                  </button>
                )}
                <button
                  type="button"
                  className="gh-voice-toast__close"
                  onClick={() => setFeedback(null)}
                  aria-label="Dismiss voice notification"
                >
                  ×
                </button>
              </div>
            )}

            {/* Centered Voice Commands Help Modal */}
            {panelOpen && (
              <div
                className="gh-voice-panel-backdrop"
                role="presentation"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) {
                    setPanelOpen(false);
                  }
                }}
              >
                <div
                  ref={panelRef}
                  className="gh-voice-panel"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Voice commands"
                >
                  <div className="gh-voice-panel__header">
                    <div>
                      <strong className="gh-voice-panel__title">Voice Commands</strong>
                      <p className="gh-voice-panel__subtitle">
                        {speechSupported
                          ? "Tap to speak one command, or lock the mic on for hands-free editing."
                          : "Use your phone keyboard mic or type a command below."}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="gh-voice-panel__close"
                      onClick={() => setPanelOpen(false)}
                      aria-label="Close voice commands panel"
                    >
                      ×
                    </button>
                  </div>

                  <div className="gh-voice-panel__controls">
                    <div className="gh-voice-panel__mic-row">
                      <button
                        type="button"
                        className={`gh-voice-panel__mic-btn${listening ? " is-listening" : ""}`}
                        onClick={handleMicTap}
                      >
                        <MicIcon size={18} />
                        <span>
                          {listening
                            ? "Listening... Tap to Stop"
                            : lockPausedForGesture
                              ? "Tap to Resume Mic"
                              : "Tap to Speak"}
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`gh-voice-panel__lock-btn${micLocked ? " is-locked" : ""}`}
                        onClick={toggleMicLock}
                        aria-pressed={micLocked}
                        title={
                          micLocked
                            ? "Mic locked on — tap to unlock"
                            : "Lock mic on for hands-free commands"
                        }
                      >
                        <LockIcon locked={micLocked} size={16} />
                        <span>{micLocked ? "Locked On" : "Lock On"}</span>
                      </button>
                    </div>

                    <form className="gh-voice-panel__form" onSubmit={handleTypedSubmit}>
                      <input
                        ref={inputRef}
                        type="text"
                        value={typedCommand}
                        onChange={(event) => setTypedCommand(event.target.value)}
                        placeholder='Type or keyboard-dictate (e.g. "open Maria")'
                        aria-label="Enter a voice command"
                        className="gh-voice-panel__input"
                      />
                      <button type="submit" className="gh-voice-panel__submit">
                        Run
                      </button>
                    </form>
                  </div>

                  <div className="gh-voice-panel__groups">
                    {VOICE_COMMAND_SUGGESTIONS.map((group) => (
                      <div key={group.heading} className="gh-voice-panel__group">
                        <span className="gh-voice-panel__group-label">{group.heading}</span>
                        <div className="gh-voice-panel__chips">
                          {group.examples.map((example) => (
                            <button
                              key={example}
                              type="button"
                              className="gh-voice-chip"
                              onClick={() => executeTranscript(example)}
                            >
                              “{example}”
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <p className="gh-voice-panel__tip">
                      <strong>More shortcuts:</strong> Say <strong>“New heading”</strong>,{" "}
                      <strong>“New paragraph”</strong>, <strong>“New photo”</strong>,{" "}
                      <strong>“New video”</strong>, <strong>“New button”</strong>,{" "}
                      <strong>“New divider”</strong>, or <strong>“New spacer”</strong> to add a
                      specific block. Say <strong>“Open Maria”</strong> or{" "}
                      <strong>“Open Easter”</strong> to jump to an item, or tap a text box and say{" "}
                      <strong>“Dictate …”</strong>.
                    </p>
                  </div>

                  <div className="gh-voice-panel__footer">
                    <label className="gh-voice-panel__toggle">
                      <input
                        type="checkbox"
                        checked={fabEnabled}
                        onChange={toggleFabPreference}
                      />
                      <span>Show floating mic button</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Unified bottom dock: compact inline status pill + ?, Lock, and Mic on one row */}
            {(fabEnabled || showListeningBar) && (
              <div className="gh-voice-dock">
                {showListeningBar && (
                  <div
                    className={`gh-voice-listening-pill${micLocked ? " is-locked" : ""}`}
                    role="status"
                  >
                    <span
                      className={`gh-voice-pulse-dot${lockPausedForGesture ? " is-paused" : ""}`}
                      aria-hidden="true"
                    />
                    <span className="gh-voice-listening-pill__text">
                      {lockPausedForGesture
                        ? "Paused"
                        : interimTranscript ||
                          (pendingDelete
                            ? 'Say "Yes" or "Cancel"'
                            : micLocked
                              ? "Locked"
                              : "Listening...")}
                    </span>
                    {lockPausedForGesture ? (
                      <button
                        type="button"
                        className="gh-voice-listening-pill__resume"
                        onClick={handleMicTap}
                      >
                        Resume
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="gh-voice-listening-pill__stop"
                      onClick={() =>
                        unlockAndStop(false, micLocked ? "Mic unlocked." : undefined)
                      }
                      aria-label={micLocked ? "Unlock and stop listening" : "Stop listening"}
                    >
                      {micLocked ? "Unlock" : "Stop"}
                    </button>
                  </div>
                )}

                {fabEnabled && (
                  <div className="gh-voice-fab-group">
                    <button
                      type="button"
                      className="gh-voice-fab-help"
                      onClick={() => setPanelOpen((prev) => !prev)}
                      aria-label="Open voice command guide"
                      aria-expanded={panelOpen}
                      title="Voice commands guide"
                    >
                      ?
                    </button>
                    <button
                      type="button"
                      className={`gh-voice-fab-lock${micLocked ? " is-locked" : ""}`}
                      onClick={toggleMicLock}
                      aria-label={
                        micLocked
                          ? "Unlock hands-free microphone"
                          : "Lock microphone on for hands-free commands"
                      }
                      aria-pressed={micLocked}
                      title={
                        micLocked
                          ? "Mic locked on — tap to unlock"
                          : "Lock mic on for hands-free commands"
                      }
                    >
                      <LockIcon locked={micLocked} size={16} />
                    </button>
                    <button
                      type="button"
                      className={`gh-voice-fab${listening ? " is-listening" : ""}${micLocked ? " is-locked" : ""}`}
                      onClick={handleMicTap}
                      aria-label={
                        listening
                          ? "Stop voice command"
                          : lockPausedForGesture
                            ? "Resume locked voice command"
                            : "Start voice command"
                      }
                      aria-pressed={listening}
                      title={
                        listening
                          ? "Tap to stop listening"
                          : lockPausedForGesture
                            ? "Tap to resume hands-free mic"
                            : "Tap to speak a command"
                      }
                    >
                      <MicIcon size={22} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <VoiceCommandContext.Provider value={contextValue}>
      {children}
      {portalContent}
    </VoiceCommandContext.Provider>
  );
}
