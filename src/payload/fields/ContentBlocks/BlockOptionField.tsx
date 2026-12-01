"use client";

import { FieldLabel, useField } from "@payloadcms/ui";
import type { SelectFieldClientComponent } from "payload";
import React from "react";

type OptionMode =
  | "textAlign"
  | "blockAlign"
  | "headingSize"
  | "textWidth"
  | "mediaSize"
  | "buttonStyle"
  | "calloutStyle"
  | "imageSide"
  | "spacerSize";

type OptionItem = {
  value: string;
  label: string;
  title: string;
  icon?: React.ReactNode;
};

const OPTIONS_BY_MODE: Record<OptionMode, OptionItem[]> = {
  textAlign: [
    {
      value: "left",
      label: "Left",
      title: "Left justified text",
      icon: (
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="2" y="3" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="2" y="8" width="9" height="2" rx="1" fill="currentColor" />
          <rect x="2" y="13" width="12" height="2" rx="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: "justify",
      label: "Justified",
      title: "Full justified text",
      icon: (
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="2" y="3" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="2" y="8" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="2" y="13" width="14" height="2" rx="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: "right",
      label: "Right",
      title: "Right justified text",
      icon: (
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect x="2" y="3" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="7" y="8" width="9" height="2" rx="1" fill="currentColor" />
          <rect x="4" y="13" width="12" height="2" rx="1" fill="currentColor" />
        </svg>
      ),
    },
  ],
  blockAlign: [
    {
      value: "left",
      label: "Left",
      title: "Align block to the left",
      icon: (
        <svg width="16" height="14" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="18" height="14" rx="2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
          <rect x="3" y="3.5" width="8" height="9" rx="1.2" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: "center",
      label: "Center",
      title: "Center block on the page",
      icon: (
        <svg width="16" height="14" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="18" height="14" rx="2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
          <rect x="6" y="3.5" width="8" height="9" rx="1.2" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: "right",
      label: "Right",
      title: "Align block to the right",
      icon: (
        <svg width="16" height="14" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="18" height="14" rx="2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
          <rect x="9" y="3.5" width="8" height="9" rx="1.2" fill="currentColor" />
        </svg>
      ),
    },
  ],
  headingSize: [
    { value: "large", label: "Large", title: "Large heading" },
    { value: "medium", label: "Medium", title: "Medium heading (default)" },
    { value: "small", label: "Small", title: "Small heading" },
  ],
  textWidth: [
    { value: "narrow", label: "Narrow", title: "Narrow reading column (~50ch)" },
    { value: "standard", label: "Standard", title: "Standard reading column (~70ch)" },
    { value: "wide", label: "Wide", title: "Full container width" },
  ],
  mediaSize: [
    { value: "small", label: "Small", title: "Small width" },
    { value: "medium", label: "Medium", title: "Medium width" },
    { value: "large", label: "Large", title: "Large width (default)" },
    { value: "full", label: "Full", title: "Full container width" },
  ],
  buttonStyle: [
    { value: "primary", label: "Terracotta", title: "Primary terracotta button" },
    { value: "secondary", label: "Gold", title: "Secondary gold highlight button" },
    { value: "outline", label: "Outline", title: "Clean bordered outline button" },
  ],
  calloutStyle: [
    { value: "quote", label: "Gold Bar Quote", title: "Editorial pull-quote with gold accent bar" },
    { value: "card", label: "Highlight Card", title: "Tinted callout card with border" },
  ],
  imageSide: [
    {
      value: "left",
      label: "Image Left",
      title: "Photo on the left, text on the right",
      icon: (
        <svg width="16" height="14" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="2" width="8" height="12" rx="1.5" fill="currentColor" />
          <rect x="11" y="3" width="8" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
          <rect x="11" y="7" width="6" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
          <rect x="11" y="11" width="7" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
        </svg>
      ),
    },
    {
      value: "right",
      label: "Image Right",
      title: "Text on the left, photo on the right",
      icon: (
        <svg width="16" height="14" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="3" width="8" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
          <rect x="1" y="7" width="6" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
          <rect x="1" y="11" width="7" height="2" rx="1" fill="currentColor" fillOpacity="0.65" />
          <rect x="11" y="2" width="8" height="12" rx="1.5" fill="currentColor" />
        </svg>
      ),
    },
  ],
  spacerSize: [
    { value: "small", label: "Small", title: "Small vertical gap (24px)" },
    { value: "medium", label: "Medium", title: "Medium vertical gap (48px)" },
    { value: "large", label: "Large", title: "Large vertical gap (80px)" },
  ],
};

const DEFAULT_VALUE_BY_MODE: Record<OptionMode, string> = {
  textAlign: "left",
  blockAlign: "left",
  headingSize: "medium",
  textWidth: "standard",
  mediaSize: "large",
  buttonStyle: "primary",
  calloutStyle: "quote",
  imageSide: "left",
  spacerSize: "medium",
};

const BlockOptionField: SelectFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path });
  const custom = field?.admin?.custom as
    | { mode?: OptionMode; defaultValue?: string }
    | undefined;
  const mode: OptionMode =
    custom?.mode && custom.mode in OPTIONS_BY_MODE
      ? custom.mode
      : "blockAlign";
  const options = OPTIONS_BY_MODE[mode];
  const fallback = custom?.defaultValue ?? DEFAULT_VALUE_BY_MODE[mode];
  const current =
    options.find((opt) => opt.value === value)?.value ?? fallback;

  const description =
    typeof field?.admin?.description === "string"
      ? field.admin.description
      : undefined;

  return (
    <div
      className="field-type select gh-block-option-field"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <FieldLabel label={field.label || ""} path={path} />
      <div
        role="radiogroup"
        aria-label={typeof field.label === "string" ? field.label : mode}
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px",
          padding: "3px",
          borderRadius: "8px",
          border: "1px solid var(--gh-border-subtle, #312a3d)",
          background: "var(--theme-elevation-0, #100d14)",
          width: "fit-content",
        }}
      >
        {options.map((opt) => {
          const active = current === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={opt.title}
              onClick={() => setValue(opt.value)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 10px",
                borderRadius: "5px",
                fontSize: "0.82rem",
                fontWeight: active ? 700 : 500,
                border: active
                  ? "1px solid var(--gh-accent, #c9a45c)"
                  : "1px solid transparent",
                background: active
                  ? "var(--gh-accent, #c9a45c)"
                  : "transparent",
                color: active
                  ? "var(--gh-accent-ink, #141118)"
                  : "var(--gh-text-primary, #f6f3eb)",
                cursor: "pointer",
                transition: "all 140ms ease",
              }}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
      {description && (
        <div
          className="field-description"
          style={{ marginTop: "6px", fontSize: "0.78rem" }}
        >
          {description}
        </div>
      )}
    </div>
  );
};

export default BlockOptionField;
