"use client";

import { FieldLabel, useField } from "@payloadcms/ui";
import type { SelectFieldClientComponent } from "payload";
import React from "react";

type SurfaceOptionMode =
  | "background"
  | "borderRadius"
  | "shadow"
  | "border"
  | "padding"
  | "width";

type OptionItem = {
  value: string;
  label: string;
  title: string;
  swatch?: string;
};

const OPTIONS_BY_MODE: Record<SurfaceOptionMode, OptionItem[]> = {
  background: [
    { value: "white", label: "White", title: "Crisp white card (#ffffff)", swatch: "#ffffff" },
    { value: "cream", label: "Warm Cream", title: "Grace House warm cream (#f7f3eb)", swatch: "#f7f3eb" },
    { value: "sand", label: "Soft Sand", title: "Grace House warm sand (#e7d8c3)", swatch: "#e7d8c3" },
    {
      value: "custom",
      label: "Custom",
      title: "Pick a custom hex color",
      swatch: "conic-gradient(from 0deg, #c9a45c, #9e5640, #624e92, #e7d8c3, #c9a45c)",
    },
  ],
  borderRadius: [
    { value: "none", label: "Square", title: "Sharp square corners" },
    { value: "sm", label: "Small", title: "Subtle rounded corners (8px)" },
    { value: "md", label: "Medium", title: "Medium rounded corners (12px, default)" },
    { value: "lg", label: "Large", title: "Generous rounded corners (16px)" },
  ],
  shadow: [
    { value: "none", label: "None", title: "No drop shadow" },
    { value: "sm", label: "Subtle", title: "Light, soft drop shadow" },
    { value: "md", label: "Medium", title: "Balanced elevated drop shadow (default)" },
    { value: "lg", label: "Deep", title: "Strong floating drop shadow" },
    { value: "custom", label: "Custom", title: "Fine-tune color, opacity, distance, angle, blur, and spread" },
  ],
  border: [
    { value: "none", label: "None", title: "No outer border" },
    { value: "subtle", label: "Subtle", title: "Delicate hairline border (default)" },
    { value: "gold", label: "Gold Accent", title: "Warm Grace House gold accent border" },
  ],
  padding: [
    { value: "compact", label: "Compact", title: "Tighter inner spacing" },
    { value: "normal", label: "Normal", title: "Balanced inner spacing (default)" },
    { value: "spacious", label: "Spacious", title: "Generous editorial breathing room" },
  ],
  width: [
    { value: "narrow", label: "Narrow", title: "Centered narrow card (max 768px)" },
    { value: "standard", label: "Standard", title: "Centered medium card (max 896px)" },
    { value: "full", label: "Full", title: "Full page container width (default)" },
  ],
};

const DEFAULT_VALUE_BY_MODE: Record<SurfaceOptionMode, string> = {
  background: "white",
  borderRadius: "md",
  shadow: "md",
  border: "subtle",
  padding: "normal",
  width: "full",
};

const SurfaceOptionField: SelectFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path });
  const custom = field?.admin?.custom as
    | { mode?: SurfaceOptionMode; defaultValue?: string }
    | undefined;
  const mode: SurfaceOptionMode =
    custom?.mode && custom.mode in OPTIONS_BY_MODE
      ? custom.mode
      : "background";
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
      className="field-type select gh-surface-option-field"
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
              {opt.swatch && (
                <span
                  aria-hidden="true"
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "999px",
                    background: opt.swatch,
                    border: "1px solid rgba(36, 39, 37, 0.35)",
                    flexShrink: 0,
                  }}
                />
              )}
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

export default SurfaceOptionField;
