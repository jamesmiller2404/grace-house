"use client";

import { FieldDescription, FieldLabel, useField } from "@payloadcms/ui";
import type { TextFieldClientComponent } from "payload";
import React from "react";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

const SurfaceColorField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path });
  const customDefault = (
    field?.admin?.custom as { defaultHex?: string } | undefined
  )?.defaultHex;
  const defaultHex =
    customDefault && HEX_RE.test(customDefault) ? customDefault : "#ffffff";
  const current = typeof value === "string" && value ? value : defaultHex;
  const pickerColor = HEX_RE.test(current.trim()) ? current.trim() : defaultHex;

  return (
    <div className="field-type text gh-surface-color-field">
      <FieldLabel htmlFor={`field-${path}`} label={field.label} path={path} />
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          marginTop: "4px",
        }}
      >
        <input
          type="color"
          aria-label={
            typeof field.label === "string"
              ? `${field.label} picker`
              : "Color picker"
          }
          value={pickerColor}
          onChange={(e) => setValue(e.target.value)}
          style={{
            width: "40px",
            height: "36px",
            padding: "2px",
            borderRadius: "8px",
            border: "1px solid var(--gh-border-subtle, #312a3d)",
            background: "transparent",
            cursor: "pointer",
          }}
        />
        <input
          id={`field-${path}`}
          type="text"
          value={current}
          placeholder={defaultHex}
          onChange={(e) => setValue(e.target.value)}
          style={{
            width: "120px",
            height: "36px",
            padding: "0 10px",
            fontFamily: "monospace",
            fontSize: "0.9rem",
          }}
        />
        {current.toLowerCase() !== defaultHex.toLowerCase() && (
          <button
            type="button"
            onClick={() => setValue(defaultHex)}
            title={`Reset to default (${defaultHex})`}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid var(--gh-border-subtle, #312a3d)",
              background: "transparent",
              color: "var(--gh-text-primary, #f6f3eb)",
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
          >
            Reset
          </button>
        )}
      </div>
      {field.admin?.description && (
        <FieldDescription description={field.admin.description} path={path} />
      )}
    </div>
  );
};

export default SurfaceColorField;
