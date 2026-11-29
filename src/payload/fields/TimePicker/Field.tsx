"use client";

import { useField } from "@payloadcms/ui";
import type { TextFieldClientProps } from "payload";
import React, { useEffect, useRef, useState } from "react";

/**
 * Admin component for `TimeField` (src/payload/fields/TimePicker/index.ts).
 *
 * Renders a plain text input — so manual entry works exactly like before —
 * plus a small clock-icon button that opens a floating dark popup panel
 * (styled after photoshop_assets/timePanel.png) with every half-hour from
 * 6:00 am around the clock to 5:30 am. Clicking an option fills the input;
 * Escape or an outside click closes it.
 */

/**
 * All 48 half-hour increments of the day as 12-hour clock labels (lowercase
 * am/pm), starting at 6:00 am and wrapping past midnight to 5:30 am. The
 * popup grid flows column-major (6 rows), so times run down each column
 * exactly like the timePanel.png mockup.
 */
function buildTimeOptions(): string[] {
  const options: string[] = [];
  for (let hour = 6; hour < 30; hour += 1) {
    const hour24 = hour % 24;
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const period = hour24 < 12 ? "am" : "pm";
    for (const minute of [0, 30]) {
      const paddedMinute = String(minute).padStart(2, "0");
      options.push(`${hour12}:${paddedMinute} ${period}`);
    }
  }
  return options;
}

const timeOptions = buildTimeOptions();

/**
 * Popup colour variables plus the styling that can't be done with inline
 * styles (hover, scrollbar, current-option states). Scoped under
 * `.time-picker-popup` so it never leaks into the rest of the admin panel.
 * The values match the DARK Events form (timePanel.png); the
 * html[data-theme='light'] block below repaints them for the Light theme.
 */
const popupCss = `
.time-picker-popup {
  --gh-tp-panel: var(--theme-elevation-100, #241f2d);
  --gh-tp-border: var(--gh-border-strong, #4a405c);
  --gh-tp-text: var(--gh-text-muted, #b8afc4);
  --gh-tp-hover: var(--gh-aubergine, #32243f);
  --gh-tp-current-text: var(--gh-accent-text, var(--gh-accent, #c9a45c));
  display: grid;
  grid-auto-flow: column;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  grid-template-rows: repeat(6, auto);
}
/* On narrow (mobile) screens, reflow to 4 columns × 12 rows so the popup
   fits the viewport width instead of being cut off. */
@media (max-width: 640px) {
  .time-picker-popup {
    grid-auto-flow: row;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-rows: none;
  }
}
.time-picker-popup .tp-option {
  background: transparent;
  border: 1px solid var(--gh-tp-border);
  border-radius: 4px;
  color: var(--gh-tp-text);
  cursor: pointer;
  font-family: var(--font-body, sans-serif);
  font-size: 12.5px;
  line-height: 1;
  padding: 8px 2px;
  text-align: center;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.time-picker-popup .tp-option:hover {
  background: var(--gh-tp-hover);
  border-color: var(--gh-accent, #c9a45c);
  color: var(--gh-text-primary, #f6f3eb);
}
.time-picker-popup .tp-option.tp-option-current {
  background: var(--gh-accent-soft, rgba(201, 164, 92, 0.15));
  border-color: var(--gh-accent, #c9a45c);
  color: var(--gh-tp-current-text);
  font-weight: 600;
}
.time-picker-popup::-webkit-scrollbar {
  width: 8px;
}
.time-picker-popup::-webkit-scrollbar-thumb {
  background: var(--gh-tp-border);
  border-radius: 4px;
}
`;

const styles: Record<string, React.CSSProperties> = {
  input: {
    background: "var(--theme-input-bg, var(--theme-elevation-0))",
    border: "1px solid var(--theme-elevation-150)",
    borderRadius: "var(--style-radius-m, 4px)",
    color: "var(--theme-text)",
    fontSize: "var(--base, 16px)",
    lineHeight: "var(--lh-base, 24px)",
    padding: "6px 10px",
    width: "100%",
  },
  inputRow: { alignItems: "center", display: "flex", gap: 8 },
  option: {
    // Chip look is handled by the .tp-option CSS classes above; keep this
    // entry as a base so grid alignment stays consistent.
    display: "block",
    width: "100%",
  },
  popup: {
    // Fixed positioning makes this float above the surrounding admin UI the
    // same way the date picker's calendar card does (no clipping by
    // scroll containers). The position values are set from the input's
    // bounding rect when the popup opens.
    background: "var(--gh-tp-panel, #241f2d)",
    border: "1px solid var(--gh-tp-border, #4a405c)",
    borderRadius: 8,
    boxShadow:
      "0 8px 24px rgba(6, 4, 10, 0.5), 0 2px 6px rgba(0, 0, 0, 0.3)",
    boxSizing: "border-box",
    // Grid layout lives in popupCss (not here) so the narrow-viewport media
    // query can reflow the columns on mobile without inline styles winning.
    maxHeight: 320,
    overflowY: "auto",
    padding: 6,
    position: "fixed",
    zIndex: 100,
  },
  pickButton: {
    alignItems: "center",
    background: "var(--theme-elevation-100)",
    border: "1px solid var(--theme-elevation-150)",
    borderRadius: "var(--style-radius-m, 4px)",
    color: "var(--theme-text)",
    cursor: "pointer",
    display: "flex",
    flexShrink: 0,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  wrapper: { position: "relative" },
};

const TimePickerField: React.FC<TextFieldClientProps> = (props) => {
  const { field, path } = props;
  const { admin, label, required } = field;
  const description = admin?.description;
  // Mockup-style fields show no label above the box — the placeholder
  // carries the meaning instead (e.g. "Start Time..."). Configured via
  // `label: false` on the field (this Payload version has no hideLabel).
  // The cast is needed because TextField's label type omits `false`.
  const hideLabel = (label as unknown) === false;
  const placeholder =
    typeof admin?.placeholder === "string" ? admin.placeholder : "e.g. 4:00 pm";

  const [popupOpen, setPopupOpen] = useState(false);
  const [popupPosition, setPopupPosition] = useState<{
    left: number;
    top: number;
    width: number;
  }>({ left: 0, top: 0, width: 0 });
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { setValue, showError, value = "" } = useField<string>({ path });

  // Anchor the popup right below the input row, floating above everything
  // else (fixed positioning, like the date picker's calendar card).
  useEffect(() => {
    if (!popupOpen || !wrapperRef.current) return;
    const update = () => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (rect) {
        // Keep the popup inside the viewport horizontally: shrink the
        // minimum 560px width on narrow screens and clamp `left` so it
        // never extends past the right edge (mobile cut-off fix).
        const viewportWidth = window.innerWidth;
        const margin = 8;
        const maxWidth = viewportWidth - margin * 2;
        const width = Math.min(Math.max(rect.width, 560), maxWidth);
        const left = Math.min(
          Math.max(rect.left, margin),
          viewportWidth - margin - width,
        );
        setPopupPosition({
          left: Math.max(left, margin),
          top: rect.bottom + 4,
          width,
        });
      }
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [popupOpen]);

  // Close the popup on Escape or when clicking outside of it.
  useEffect(() => {
    if (!popupOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPopupOpen(false);
    };
    const onMouseDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setPopupOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [popupOpen]);

  // Highlight the option currently stored in the field (case-insensitive).
  const currentValue =
    typeof value === "string" ? value.trim().toLowerCase() : "";

  // Payload labels/descriptions can be a string or an i18n Record —
  // fall back to the first translation when given a Record.
  const labelText =
    typeof label === "string"
      ? label
      : (Object.values(label ?? {})[0] ?? "This field");
  const descriptionText =
    typeof description === "string"
      ? description
      : Object.values(description ?? {})[0];

  return (
    <div
      className="field-type text"
      data-error={showError ? "true" : "false"}
      ref={wrapperRef}
    >
      <style>{popupCss}</style>
      {!hideLabel && (
        <label className="field-label" htmlFor={`field-${path}`}>
          {labelText}
          {required && <span className="field-required">*</span>}
        </label>
      )}
      <div style={styles.wrapper}>
        <div style={styles.inputRow}>
          <input
            id={`field-${path}`}
            aria-label={hideLabel ? labelText : undefined}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            style={styles.input}
            type="text"
            value={value ?? ""}
          />
          <button
            aria-expanded={popupOpen}
            aria-haspopup="grid"
            aria-label={`Pick a time for ${labelText}`}
            onClick={() => setPopupOpen((open) => !open)}
            style={styles.pickButton}
            title={popupOpen ? "Close time picker" : "Pick a time"}
            type="button"
          >
            {/* Small clock icon instead of a text button */}
            <svg
              aria-hidden="true"
              fill="none"
              height="16"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="16"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </button>
        </div>
        {popupOpen && (
          <div
            className="time-picker-popup"
            style={{
              ...styles.popup,
              left: popupPosition.left,
              top: popupPosition.top,
              width: popupPosition.width,
            }}
          >
            {timeOptions.map((option) => {
              const isCurrent = option.toLowerCase() === currentValue;
              return (
                <button
                  aria-pressed={isCurrent}
                  className={
                    isCurrent ? "tp-option tp-option-current" : "tp-option"
                  }
                  key={option}
                  onClick={() => {
                    setValue(option);
                    setPopupOpen(false);
                  }}
                  style={styles.option}
                  type="button"
                >
                  {option}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {descriptionText && (
        <div className="field-description">{descriptionText}</div>
      )}
      {showError && <div className="field-error">{labelText} is required.</div>}
    </div>
  );
};

export default TimePickerField;
