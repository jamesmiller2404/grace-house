"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { getVimeoEmbedUrl, parseVideoUrl } from "@/lib/videoEmbed";

type YTPlayerInstance = {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  loadModule?: (module: string) => void;
  unloadModule?: (module: string) => void;
  setOption?: (module: string, option: string, value: unknown) => void;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (
    elementId: string,
    options: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayerInstance;
};

type VimeoTextTrack = {
  language: string;
  kind: string;
  label: string;
  mode: string;
};

type VimeoPlayerInstance = {
  play: () => Promise<void>;
  pause: () => Promise<void>;
  setCurrentTime: (seconds: number) => Promise<number>;
  getDuration: () => Promise<number>;
  getVideoWidth: () => Promise<number>;
  getVideoHeight: () => Promise<number>;
  getVolume: () => Promise<number>;
  setVolume: (volume: number) => Promise<number>;
  getMuted: () => Promise<boolean>;
  setMuted: (muted: boolean) => Promise<boolean>;
  getTextTracks?: () => Promise<VimeoTextTrack[]>;
  enableTextTrack?: (language: string, kind?: string) => Promise<unknown>;
  disableTextTrack?: () => Promise<void>;
  on: (
    event: string,
    callback: (data?: { seconds?: number; duration?: number; volume?: number }) => void,
  ) => void;
  destroy: () => Promise<void>;
};

type VimeoNamespace = {
  Player: new (iframe: HTMLIFrameElement) => VimeoPlayerInstance;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    Vimeo?: VimeoNamespace;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;
let vimeoApiPromise: Promise<VimeoNamespace> | null = null;

function loadYouTubeAPI(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube API requires a browser."));
  }
  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT) resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    } else {
      const check = window.setInterval(() => {
        if (window.YT && typeof window.YT.Player === "function") {
          window.clearInterval(check);
          resolve(window.YT);
        }
      }, 50);
    }
  });

  return ytApiPromise;
}

function loadVimeoAPI(): Promise<VimeoNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Vimeo API requires a browser."));
  }
  if (window.Vimeo && typeof window.Vimeo.Player === "function") {
    return Promise.resolve(window.Vimeo);
  }
  if (vimeoApiPromise) return vimeoApiPromise;

  vimeoApiPromise = new Promise<VimeoNamespace>((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://player.vimeo.com/api/player.js"]',
    );
    if (existingScript) {
      const check = window.setInterval(() => {
        if (window.Vimeo && typeof window.Vimeo.Player === "function") {
          window.clearInterval(check);
          resolve(window.Vimeo);
        }
      }, 50);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://player.vimeo.com/api/player.js";
    script.async = true;
    script.onload = () => {
      if (window.Vimeo) {
        resolve(window.Vimeo);
      } else {
        reject(new Error("Vimeo Player API failed to initialize."));
      }
    };
    script.onerror = () => reject(new Error("Could not load Vimeo Player API."));
    document.head.appendChild(script);
  });

  return vimeoApiPromise;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const AUDIO_PREFS_KEY = "gh-video-audio-prefs";
const DEFAULT_VOLUME = 75;

type SavedAudioPrefs = {
  volume: number;
  muted: boolean;
};

function readSavedAudioPrefs(): SavedAudioPrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { volume?: unknown; muted?: unknown };
    if (typeof parsed?.volume !== "number" || !Number.isFinite(parsed.volume)) {
      return null;
    }
    return {
      volume: Math.max(0, Math.min(100, Math.round(parsed.volume))),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return null;
  }
}

function saveAudioPrefs(volume: number, muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    const clamped = Math.max(0, Math.min(100, Math.round(volume)));
    window.localStorage.setItem(
      AUDIO_PREFS_KEY,
      JSON.stringify({ volume: clamped, muted }),
    );
  } catch {
    // Ignore storage errors (e.g. private browsing / quota).
  }
}

export type VideoEmbedProps = {
  videoUrl: string;
  caption?: string;
  compact?: boolean;
};

export default function VideoEmbed({
  videoUrl,
  caption,
  compact = false,
}: VideoEmbedProps) {
  const parsed = parseVideoUrl(videoUrl);
  const reactId = useId().replace(/:/g, "");
  const ytContainerId = `gh-yt-${reactId}`;

  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const vimeoIframeRef = useRef<HTMLIFrameElement | null>(null);
  const vimeoPlayerRef = useRef<VimeoPlayerInstance | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const volumeDraggingRef = useRef(false);
  const lastVolumeRef = useRef(DEFAULT_VOLUME);

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [vimeoTracks, setVimeoTracks] = useState<VimeoTextTrack[]>([]);
  const [aspectRatio, setAspectRatio] = useState<number>(() =>
    videoUrl.includes("/shorts/") ? 9 / 16 : 16 / 9,
  );

  const provider = parsed?.provider ?? null;
  const videoId = parsed?.id ?? null;
  const vimeoHash = parsed?.provider === "vimeo" ? parsed.hash : undefined;

  // Hydrate any saved user audio preference right after mount so the slider
  // doesn't start at DEFAULT_VOLUME and visually snap once the player loads.
  useEffect(() => {
    const saved = readSavedAudioPrefs();
    if (!saved) return;
    const frame = window.requestAnimationFrame(() => {
      const targetVol = saved.volume > 0 ? saved.volume : DEFAULT_VOLUME;
      lastVolumeRef.current = targetVol;
      setVolume(targetVol);
      setMuted(saved.muted || saved.volume === 0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (provider !== "youtube" || !videoId) return;
    let cancelled = false;

    void fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((meta: { width?: unknown; height?: unknown } | null) => {
        if (
          !cancelled &&
          typeof meta?.width === "number" &&
          typeof meta?.height === "number" &&
          meta.width > 0 &&
          meta.height > 0
        ) {
          setAspectRatio(meta.width / meta.height);
        }
      })
      .catch(() => undefined);

    void loadYouTubeAPI().then((YT) => {
      if (cancelled) return;
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = new YT.Player(ytContainerId, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          controls: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          cc_load_policy: 0,
          playsinline: 1,
          fs: 1,
          disablekb: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (cancelled || !ytPlayerRef.current) return;
            const yt = ytPlayerRef.current;
            const saved = readSavedAudioPrefs();
            if (saved) {
              const targetVol = saved.volume > 0 ? saved.volume : DEFAULT_VOLUME;
              lastVolumeRef.current = targetVol;
              if (saved.muted || saved.volume === 0) {
                yt.setVolume(targetVol);
                yt.mute();
                setVolume(targetVol);
                setMuted(true);
              } else {
                yt.unMute();
                yt.setVolume(targetVol);
                setVolume(targetVol);
                setMuted(false);
              }
            } else {
              lastVolumeRef.current = DEFAULT_VOLUME;
              yt.unMute();
              yt.setVolume(DEFAULT_VOLUME);
              setVolume(DEFAULT_VOLUME);
              setMuted(false);
            }
            setReady(true);
            setDuration(yt.getDuration() || 0);
          },
          onStateChange: (event) => {
            if (cancelled) return;
            setPlaying(event.data === 1);
            if (event.data === 0) {
              setCurrentTime(0);
            }
            if (ytPlayerRef.current) {
              const dur = ytPlayerRef.current.getDuration();
              if (dur > 0) setDuration(dur);
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = null;
      setReady(false);
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    };
  }, [provider, videoId, ytContainerId]);

  useEffect(() => {
    if (provider !== "vimeo" || !videoId) return;
    const iframe = vimeoIframeRef.current;
    if (!iframe) return;
    let cancelled = false;

    void loadVimeoAPI().then((Vimeo) => {
      if (cancelled || !vimeoIframeRef.current) return;
      const player = new Vimeo.Player(vimeoIframeRef.current);
      vimeoPlayerRef.current = player;
      let initialVolumeSynced = false;

      void Promise.all([
        player.getDuration().catch(() => 0),
        player.getVideoWidth().catch(() => 0),
        player.getVideoHeight().catch(() => 0),
        player.getTextTracks ? player.getTextTracks().catch(() => []) : Promise.resolve([]),
      ]).then(async ([dur, w, h, tracks]) => {
        if (cancelled) return;
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
        if (w > 0 && h > 0) setAspectRatio(w / h);
        if (Array.isArray(tracks)) {
          setVimeoTracks(tracks);
          setCaptionsOn(tracks.some((t) => t.mode === "showing"));
        }
        const saved = readSavedAudioPrefs();
        if (saved) {
          const targetVol = saved.volume > 0 ? saved.volume : DEFAULT_VOLUME;
          lastVolumeRef.current = targetVol;
          if (saved.muted || saved.volume === 0) {
            setVolume(targetVol);
            setMuted(true);
            await player.setMuted(true).catch(() => undefined);
          } else {
            setVolume(targetVol);
            setMuted(false);
            await player.setMuted(false).catch(() => undefined);
            await player.setVolume(targetVol / 100).catch(() => undefined);
          }
        } else {
          lastVolumeRef.current = DEFAULT_VOLUME;
          setVolume(DEFAULT_VOLUME);
          setMuted(false);
          await player.setMuted(false).catch(() => undefined);
          await player.setVolume(DEFAULT_VOLUME / 100).catch(() => undefined);
        }
        initialVolumeSynced = true;
        if (!cancelled) setReady(true);
      });

      player.on("volumechange", (data) => {
        if (cancelled || !initialVolumeSynced || volumeDraggingRef.current) return;
        if (typeof data?.volume === "number") {
          const pct = Math.max(0, Math.min(100, Math.round(data.volume * 100)));
          if (pct === 0) {
            setMuted(true);
          } else {
            lastVolumeRef.current = pct;
            setVolume(pct);
            setMuted(false);
          }
        }
      });

      player.on("play", () => {
        if (!cancelled) setPlaying(true);
      });
      player.on("pause", () => {
        if (!cancelled) setPlaying(false);
      });
      player.on("ended", () => {
        if (!cancelled) {
          setPlaying(false);
          setCurrentTime(0);
        }
      });
      player.on("timeupdate", (data) => {
        if (cancelled || draggingRef.current) return;
        if (typeof data?.seconds === "number") setCurrentTime(data.seconds);
        if (typeof data?.duration === "number" && data.duration > 0) {
          setDuration(data.duration);
        }
      });
    });

    return () => {
      cancelled = true;
      void vimeoPlayerRef.current?.destroy().catch(() => undefined);
      vimeoPlayerRef.current = null;
      setReady(false);
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    };
  }, [provider, videoId, vimeoHash]);

  useEffect(() => {
    if (provider !== "youtube" || !ready || !playing) return;
    const interval = window.setInterval(() => {
      if (!ytPlayerRef.current || draggingRef.current) return;
      const t = ytPlayerRef.current.getCurrentTime();
      const d = ytPlayerRef.current.getDuration();
      if (Number.isFinite(t)) setCurrentTime(t);
      if (Number.isFinite(d) && d > 0) setDuration(d);
    }, 250);
    return () => window.clearInterval(interval);
  }, [provider, ready, playing]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(
        Boolean(wrapperRef.current && document.fullscreenElement === wrapperRef.current),
      );
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  if (!parsed) return null;

  const togglePlay = () => {
    if (!ready) return;
    if (parsed.provider === "youtube") {
      if (!ytPlayerRef.current) return;
      if (playing) {
        ytPlayerRef.current.pauseVideo();
      } else {
        ytPlayerRef.current.playVideo();
      }
      return;
    }

    if (!vimeoPlayerRef.current) return;
    if (playing) {
      void vimeoPlayerRef.current.pause();
    } else {
      void vimeoPlayerRef.current.play();
    }
  };

  const handleStop = () => {
    if (!ready) return;
    if (parsed.provider === "youtube") {
      if (!ytPlayerRef.current) return;
      ytPlayerRef.current.pauseVideo();
      ytPlayerRef.current.seekTo(0, true);
      setPlaying(false);
      setCurrentTime(0);
      return;
    }

    if (!vimeoPlayerRef.current) return;
    void vimeoPlayerRef.current.pause();
    void vimeoPlayerRef.current.setCurrentTime(0);
    setPlaying(false);
    setCurrentTime(0);
  };

  const handleScrub = (nextSeconds: number) => {
    setCurrentTime(nextSeconds);
    if (!ready) return;
    if (parsed.provider === "youtube") {
      ytPlayerRef.current?.seekTo(nextSeconds, true);
    } else {
      void vimeoPlayerRef.current?.setCurrentTime(nextSeconds);
    }
  };

  const handleVolumeChange = (rawVolume: number) => {
    const next = Math.max(0, Math.min(100, Math.round(rawVolume)));
    if (next > 0) {
      lastVolumeRef.current = next;
      setVolume(next);
      setMuted(false);
      saveAudioPrefs(next, false);
      if (!ready) return;
      if (parsed.provider === "youtube") {
        const yt = ytPlayerRef.current;
        if (!yt) return;
        yt.unMute();
        yt.setVolume(next);
      } else {
        const vimeo = vimeoPlayerRef.current;
        if (!vimeo) return;
        void vimeo.setMuted(false).catch(() => undefined);
        void vimeo.setVolume(next / 100).catch(() => undefined);
      }
      return;
    }

    const savedRestore = lastVolumeRef.current > 0 ? lastVolumeRef.current : DEFAULT_VOLUME;
    setVolume(0);
    setMuted(true);
    saveAudioPrefs(savedRestore, true);
    if (!ready) return;
    if (parsed.provider === "youtube") {
      const yt = ytPlayerRef.current;
      if (!yt) return;
      yt.setVolume(0);
      yt.mute();
    } else {
      const vimeo = vimeoPlayerRef.current;
      if (!vimeo) return;
      void vimeo.setMuted(true).catch(() => undefined);
      void vimeo.setVolume(0).catch(() => undefined);
    }
  };

  const toggleMute = () => {
    if (!ready) return;
    if (muted || volume === 0) {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : DEFAULT_VOLUME;
      setMuted(false);
      setVolume(restored);
      saveAudioPrefs(restored, false);
      if (parsed.provider === "youtube") {
        const yt = ytPlayerRef.current;
        if (!yt) return;
        yt.unMute();
        yt.setVolume(restored);
      } else {
        const vimeo = vimeoPlayerRef.current;
        if (!vimeo) return;
        void vimeo.setMuted(false).catch(() => undefined);
        void vimeo.setVolume(restored / 100).catch(() => undefined);
      }
      return;
    }

    lastVolumeRef.current = volume;
    setMuted(true);
    saveAudioPrefs(volume, true);
    if (parsed.provider === "youtube") {
      ytPlayerRef.current?.mute();
    } else {
      void vimeoPlayerRef.current?.setMuted(true).catch(() => undefined);
    }
  };

  const effectiveVolume = muted ? 0 : volume;

  const toggleCaptions = () => {
    if (!ready) return;
    const next = !captionsOn;
    if (parsed.provider === "youtube") {
      const yt = ytPlayerRef.current;
      if (!yt) return;
      if (next) {
        yt.loadModule?.("captions");
        yt.setOption?.("captions", "track", { languageCode: "en" });
      } else {
        yt.unloadModule?.("captions");
      }
      setCaptionsOn(next);
      return;
    }

    const vimeo = vimeoPlayerRef.current;
    if (!vimeo) return;
    if (next) {
      const preferred =
        vimeoTracks.find((t) => t.language.startsWith("en")) || vimeoTracks[0];
      if (preferred) {
        void vimeo.enableTextTrack?.(preferred.language, preferred.kind);
        setCaptionsOn(true);
      }
    } else {
      void vimeo.disableTextTrack?.();
      setCaptionsOn(false);
    }
  };

  const canToggleCaptions =
    parsed.provider === "youtube" || vimeoTracks.length > 0;

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser/iframe policy.
    }
  };

  return (
    <figure className={compact ? "my-3" : "my-8"} style={compact ? { margin: "12px 0" } : undefined}>
      <div
        ref={wrapperRef}
        className="flex flex-col overflow-hidden rounded-lg border border-ink/15 bg-black shadow-sm"
        style={{
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          borderRadius: "8px",
          background: "#000",
          border: "1px solid rgba(201, 164, 92, 0.28)",
          ...(!isFullscreen && aspectRatio < 1 ? { maxWidth: "420px" } : {}),
        }}
      >
        <div
          className={
            isFullscreen
              ? "relative flex-1 w-full bg-black"
              : "relative w-full bg-black"
          }
          style={{
            position: "relative",
            width: "100%",
            background: "#000",
            ...(isFullscreen
              ? { flex: "1 1 0%" }
              : { aspectRatio: String(aspectRatio) }),
          }}
        >
          {parsed.provider === "youtube" ? (
            <div
              key={`yt-${parsed.id}`}
              id={ytContainerId}
              className="h-full w-full"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
              }}
            />
          ) : (
            <iframe
              key={`vimeo-${parsed.id}-${parsed.hash || ""}`}
              ref={vimeoIframeRef}
              src={getVimeoEmbedUrl(parsed.id, parsed.hash)}
              title={caption || "Vimeo video"}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                border: 0,
                display: "block",
              }}
            />
          )}
        </div>

        <div
          className="flex flex-wrap items-center gap-2 bg-[#1d1825] px-3 py-2.5 text-[#f5f1ea] sm:flex-nowrap sm:gap-3"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "8px",
            background: "#1d1825",
            padding: "10px 12px",
            color: "#f5f1ea",
            borderTop: "1px solid rgba(201, 164, 92, 0.25)",
          }}
        >
          <button
            type="button"
            disabled={!ready}
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className="inline-flex h-8 min-w-[60px] items-center justify-center rounded border border-[#c9a45c]/60 bg-[#c9a45c] px-2.5 text-xs font-bold tracking-wide text-[#141118] uppercase transition hover:bg-[#e3a857] disabled:opacity-50"
          >
            {playing ? "Pause" : "Play"}
          </button>

          <button
            type="button"
            disabled={!ready}
            onClick={handleStop}
            aria-label="Stop video"
            className="inline-flex h-8 items-center justify-center rounded border border-[#4a405c] bg-[#261e32] px-2.5 text-xs font-semibold text-[#f5f1ea] transition hover:border-[#c9a45c] disabled:opacity-50"
          >
            Stop
          </button>

          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 100}
            step={0.5}
            value={Math.min(currentTime, duration > 0 ? duration : 100)}
            disabled={!ready || duration <= 0}
            aria-label="Seek video"
            onMouseDown={() => {
              draggingRef.current = true;
            }}
            onMouseUp={() => {
              draggingRef.current = false;
            }}
            onTouchStart={() => {
              draggingRef.current = true;
            }}
            onTouchEnd={() => {
              draggingRef.current = false;
            }}
            onChange={(event) => handleScrub(Number(event.currentTarget.value))}
            className="order-first h-2 w-full min-w-0 basis-full cursor-pointer accent-[#c9a45c] sm:order-none sm:h-1.5 sm:w-auto sm:flex-1 sm:basis-auto"
          />

          <span className="ml-auto font-mono text-xs whitespace-nowrap text-[#dad5dd] sm:ml-0 sm:min-w-[78px] sm:text-right">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <div
            className="flex shrink-0 items-center gap-1.5"
            style={{
              display: "flex",
              flexShrink: 0,
              alignItems: "center",
              gap: "6px",
            }}
          >
            <button
              type="button"
              disabled={!ready}
              onClick={toggleMute}
              aria-pressed={effectiveVolume === 0}
              aria-label={effectiveVolume === 0 ? "Unmute video" : "Mute video"}
              title={effectiveVolume === 0 ? "Unmute" : "Mute"}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#4a405c] bg-[#261e32] text-[#f5f1ea] transition hover:border-[#c9a45c] disabled:opacity-50"
              style={{
                display: "inline-flex",
                height: "32px",
                width: "32px",
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "4px",
                border:
                  effectiveVolume === 0
                    ? "1px solid #c9a45c"
                    : "1px solid #4a405c",
                background: effectiveVolume === 0 ? "#c9a45c" : "#261e32",
                color: effectiveVolume === 0 ? "#141118" : "#f5f1ea",
                cursor: ready ? "pointer" : "not-allowed",
              }}
            >
              {effectiveVolume === 0 ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : effectiveVolume < 50 ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              ) : (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={effectiveVolume}
              disabled={!ready}
              aria-label="Volume"
              aria-valuetext={
                effectiveVolume === 0 ? "Muted" : `${effectiveVolume}%`
              }
              onPointerDown={() => {
                volumeDraggingRef.current = true;
              }}
              onPointerUp={() => {
                volumeDraggingRef.current = false;
              }}
              onPointerCancel={() => {
                volumeDraggingRef.current = false;
              }}
              onChange={(event) =>
                handleVolumeChange(Number(event.currentTarget.value))
              }
              className="h-1.5 w-16 cursor-pointer accent-[#c9a45c] disabled:opacity-50 sm:w-20"
              style={{
                width: "72px",
                accentColor: "#c9a45c",
                cursor: ready ? "pointer" : "not-allowed",
              }}
            />
          </div>

          {canToggleCaptions && (
            <button
              type="button"
              disabled={!ready}
              onClick={toggleCaptions}
              aria-pressed={captionsOn}
              aria-label={captionsOn ? "Turn off captions" : "Turn on captions"}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded border px-2 text-xs font-bold transition disabled:opacity-50"
              style={{
                borderColor: captionsOn ? "#c9a45c" : "#4a405c",
                background: captionsOn ? "#c9a45c" : "#261e32",
                color: captionsOn ? "#141118" : "#f5f1ea",
              }}
            >
              CC
            </button>
          )}

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded border border-[#4a405c] bg-[#261e32] px-2.5 text-xs font-semibold text-[#f5f1ea] transition hover:border-[#c9a45c]"
          >
            {isFullscreen ? "Exit" : "Full"}
          </button>
        </div>
      </div>

      {caption && (
        <figcaption className="text-ink/70 mt-2 text-sm">{caption}</figcaption>
      )}
    </figure>
  );
}
