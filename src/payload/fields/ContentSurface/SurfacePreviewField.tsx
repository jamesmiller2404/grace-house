"use client";

import { useFormFields } from "@payloadcms/ui";
import {
  buildSurfaceBoxShadow,
  mapContentSurface,
} from "@/lib/contentSurface";
import React from "react";

const BG_HEX: Record<string, string> = {
  white: "#ffffff",
  cream: "#f7f3eb",
  sand: "#e7d8c3",
};

const RADIUS_PX: Record<string, string> = {
  none: "0px",
  sm: "8px",
  md: "12px",
  lg: "16px",
};

const BORDER_CSS: Record<string, string> = {
  none: "1px solid transparent",
  subtle: "1px solid rgba(50, 36, 63, 0.15)",
  gold: "1px solid rgba(201, 164, 92, 0.65)",
};

const WIDTH_PCT: Record<string, string> = {
  narrow: "68%",
  standard: "82%",
  full: "100%",
};

/**
 * Live mini-card preview rendered inside the Content Background Card group so
 * editors immediately see their chosen background, corners, border, and drop
 * shadow update in real time as they adjust sliders.
 */
const SurfacePreviewField: React.FC = () => {
  const surface = useFormFields(([fields]) =>
    mapContentSurface({
      enabled: fields["contentSurface.enabled"]?.value,
      includeHeading: fields["contentSurface.includeHeading"]?.value,
      background: fields["contentSurface.background"]?.value,
      customColor: fields["contentSurface.customColor"]?.value,
      borderRadius: fields["contentSurface.borderRadius"]?.value,
      shadow: fields["contentSurface.shadow"]?.value,
      shadowColor: fields["contentSurface.shadowColor"]?.value,
      shadowOpacity: fields["contentSurface.shadowOpacity"]?.value,
      shadowDistance: fields["contentSurface.shadowDistance"]?.value,
      shadowAngle: fields["contentSurface.shadowAngle"]?.value,
      shadowBlur: fields["contentSurface.shadowBlur"]?.value,
      shadowSpread: fields["contentSurface.shadowSpread"]?.value,
      border: fields["contentSurface.border"]?.value,
      padding: fields["contentSurface.padding"]?.value,
      width: fields["contentSurface.width"]?.value,
      marginY: fields["contentSurface.marginY"]?.value,
      marginX: fields["contentSurface.marginX"]?.value,
    }),
  );

  if (!surface.enabled) return null;

  const cardBg =
    surface.background === "custom"
      ? surface.customColor
      : BG_HEX[surface.background] ?? "#ffffff";
  const stageBg = surface.background === "cream" ? "#e7d8c3" : "#f7f3eb";
  const boxShadow = buildSurfaceBoxShadow(surface);
  const previewPadY = 24 + Math.round(surface.marginY * 0.45);
  const previewPadX = 20 + Math.round(surface.marginX * 0.45);

  return (
    <div style={{ marginTop: "6px", marginBottom: "14px" }}>
      <div
        style={{
          fontSize: "0.78rem",
          fontWeight: 600,
          color: "var(--gh-text-muted, #b8afc4)",
          marginBottom: "6px",
        }}
      >
        Live Card &amp; Shadow Preview
      </div>
      <div
        style={{
          background: stageBg,
          borderRadius: "10px",
          padding: `${previewPadY}px ${previewPadX}px`,
          border: "1px solid var(--gh-border-subtle, #312a3d)",
          overflow: "hidden",
          transition: "padding 120ms ease",
        }}
      >
        <div
          style={{
            width: WIDTH_PCT[surface.width] ?? "100%",
            margin: "0 auto",
            background: cardBg,
            borderRadius: RADIUS_PX[surface.borderRadius] ?? "12px",
            border: BORDER_CSS[surface.border] ?? BORDER_CSS.subtle,
            boxShadow: boxShadow ?? "none",
            padding:
              surface.padding === "compact"
                ? "14px 18px"
                : surface.padding === "spacious"
                  ? "26px 30px"
                  : "20px 24px",
            transition: "all 120ms ease",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "3px",
              borderRadius: "999px",
              background: "#c9a45c",
              marginBottom: "10px",
            }}
          />
          <div
            style={{
              height: "10px",
              width: "42%",
              borderRadius: "4px",
              background: "rgba(36, 39, 37, 0.72)",
              marginBottom: "10px",
            }}
          />
          <div
            style={{
              height: "7px",
              width: "92%",
              borderRadius: "4px",
              background: "rgba(36, 39, 37, 0.25)",
              marginBottom: "6px",
            }}
          />
          <div
            style={{
              height: "7px",
              width: "78%",
              borderRadius: "4px",
              background: "rgba(36, 39, 37, 0.25)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SurfacePreviewField;
