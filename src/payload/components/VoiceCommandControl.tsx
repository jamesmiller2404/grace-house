"use client";

import React from "react";
import { useAuth } from "@payloadcms/ui";

import { useVoiceCommands } from "./VoiceCommandProvider";

/**
 * Header toolbar button rendered alongside ThemeToggle & NotificationBell.
 * Delegates state and Web Speech API lifecycle to the root-level
 * VoiceCommandProvider so Lock-on hands-free mode persists across admin pages.
 */
export default function VoiceCommandControl() {
  const { user } = useAuth();
  const { panelOpen, listening, micLocked, togglePanel } = useVoiceCommands();

  if (!user) return null;

  return (
    <div
      className="gh-voice-ui gh-voice-header-wrap"
      style={{ position: "relative", display: "inline-flex", alignItems: "center" }}
    >
      <button
        type="button"
        onClick={togglePanel}
        aria-label={micLocked ? "Voice commands (mic locked on)" : "Voice commands"}
        aria-expanded={panelOpen}
        title={micLocked ? "Voice commands (mic locked on)" : "Voice commands"}
        className={`gh-voice-header-btn${listening ? " is-listening" : ""}${micLocked ? " is-locked" : ""}${panelOpen ? " is-open" : ""}`}
      >
        <svg
          width="18"
          height="18"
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
      </button>
    </div>
  );
}
