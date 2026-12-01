"use client";

import { FieldDescription, FieldLabel, useField } from "@payloadcms/ui";
import type { NumberFieldClientComponent } from "payload";
import React from "react";

type SliderCustom = {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
};

const SurfaceSliderField: NumberFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<number>({ path });
  const custom = (field?.admin?.custom as SliderCustom | undefined) ?? {};
  const min = custom.min ?? field.min ?? 0;
  const max = custom.max ?? field.max ?? 100;
  const step = custom.step ?? 1;
  const defaultVal = custom.defaultValue ?? 0;
  const unit = custom.unit ?? "";

  const current =
    typeof value === "number" && !Number.isNaN(value)
      ? Math.max(min, Math.min(max, value))
      : defaultVal;

  return (
    <div
      className="field-type number gh-surface-slider-field"
      style={{ display: "flex", flexDirection: "column", gap: "4px" }}
    >
      <FieldLabel htmlFor={`field-${path}`} label={field.label} path={path} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <input
          id={`field-${path}`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          onChange={(e) => setValue(Number(e.target.value))}
          style={{
            flex: "1 1 auto",
            minWidth: "110px",
            accentColor: "var(--gh-accent, #c9a45c)",
            cursor: "pointer",
          }}
        />
        <span
          style={{
            minWidth: "46px",
            textAlign: "right",
            fontFamily: "monospace",
            fontSize: "0.88rem",
            fontWeight: 600,
            color: "var(--gh-text-primary, #f6f3eb)",
          }}
        >
          {current}
          {unit}
        </span>
        {current !== defaultVal && (
          <button
            type="button"
            onClick={() => setValue(defaultVal)}
            title={`Reset to default (${defaultVal}${unit})`}
            style={{
              padding: "3px 8px",
              borderRadius: "5px",
              border: "1px solid var(--gh-border-subtle, #312a3d)",
              background: "transparent",
              color: "var(--gh-text-muted, #b8afc4)",
              fontSize: "0.75rem",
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

export default SurfaceSliderField;
