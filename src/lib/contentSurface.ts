export type SurfaceBackground = "white" | "cream" | "sand" | "custom";
export type SurfaceRadius = "none" | "sm" | "md" | "lg";
export type SurfaceShadow = "none" | "sm" | "md" | "lg" | "custom";
export type SurfaceBorder = "none" | "subtle" | "gold";
export type SurfacePadding = "compact" | "normal" | "spacious";
export type SurfaceWidth = "narrow" | "standard" | "full";

export type ContentSurfaceConfig = {
  enabled: boolean;
  includeHeading: boolean;
  background: SurfaceBackground;
  customColor: string;
  borderRadius: SurfaceRadius;
  shadow: SurfaceShadow;
  shadowColor: string;
  shadowOpacity: number;
  shadowDistance: number;
  shadowAngle: number;
  shadowBlur: number;
  shadowSpread: number;
  border: SurfaceBorder;
  padding: SurfacePadding;
  width: SurfaceWidth;
  marginY: number;
  marginX: number;
};

export const DEFAULT_CONTENT_SURFACE: ContentSurfaceConfig = {
  enabled: false,
  includeHeading: false,
  background: "white",
  customColor: "#ffffff",
  borderRadius: "md",
  shadow: "md",
  shadowColor: "#18121e",
  shadowOpacity: 32,
  shadowDistance: 12,
  shadowAngle: 90,
  shadowBlur: 28,
  shadowSpread: 0,
  border: "subtle",
  padding: "normal",
  width: "full",
  marginY: 0,
  marginX: 0,
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

/**
 * Compute the CSS `box-shadow` string for a `ContentSurfaceConfig`.
 * Preset levels (`sm`, `md`, `lg`) use richer, clearly visible elevation shadows;
 * `custom` builds the exact shadow from color, opacity, distance, angle, blur,
 * and spread.
 */
export function buildSurfaceBoxShadow(
  surface?: ContentSurfaceConfig,
): string | undefined {
  if (!surface?.enabled || surface.shadow === "none") return undefined;

  if (surface.shadow === "sm") {
    return "0 4px 14px -2px rgba(24, 18, 30, 0.16), 0 2px 6px -1px rgba(24, 18, 30, 0.1)";
  }
  if (surface.shadow === "md") {
    return "0 12px 30px -4px rgba(24, 18, 30, 0.24), 0 4px 12px -2px rgba(24, 18, 30, 0.14)";
  }
  if (surface.shadow === "lg") {
    return "0 20px 48px -6px rgba(24, 18, 30, 0.36), 0 8px 18px -4px rgba(24, 18, 30, 0.2)";
  }

  // Custom drop shadow
  const hex = HEX_COLOR_RE.test(surface.shadowColor.trim())
    ? surface.shadowColor.trim()
    : "#18121e";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const alpha = Math.max(0, Math.min(100, surface.shadowOpacity)) / 100;
  if (alpha <= 0) return undefined;

  const rad = (surface.shadowAngle * Math.PI) / 180;
  const ox = Math.round(Math.cos(rad) * surface.shadowDistance * 10) / 10;
  const oy = Math.round(Math.sin(rad) * surface.shadowDistance * 10) / 10;
  const blur = Math.max(0, surface.shadowBlur);
  const spread = surface.shadowSpread;

  return `${ox}px ${oy}px ${blur}px ${spread}px rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Normalize a Payload `contentSurface` group object (from either server
 * queries or client-side admin live previews) into a safe `ContentSurfaceConfig`.
 */
export function mapContentSurface(raw: unknown): ContentSurfaceConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_CONTENT_SURFACE;
  }
  const obj = raw as Record<string, unknown>;
  const enabled = obj.enabled === true;
  const includeHeading = obj.includeHeading === true;
  const background: SurfaceBackground =
    obj.background === "cream" ||
    obj.background === "sand" ||
    obj.background === "custom"
      ? obj.background
      : "white";
  const rawColor =
    typeof obj.customColor === "string" ? obj.customColor.trim() : "";
  const customColor = HEX_COLOR_RE.test(rawColor) ? rawColor : "#ffffff";
  const borderRadius: SurfaceRadius =
    obj.borderRadius === "none" ||
    obj.borderRadius === "sm" ||
    obj.borderRadius === "lg"
      ? obj.borderRadius
      : "md";
  const shadow: SurfaceShadow =
    obj.shadow === "none" ||
    obj.shadow === "sm" ||
    obj.shadow === "lg" ||
    obj.shadow === "custom"
      ? obj.shadow
      : "md";
  const rawShadowColor =
    typeof obj.shadowColor === "string" ? obj.shadowColor.trim() : "";
  const shadowColor = HEX_COLOR_RE.test(rawShadowColor)
    ? rawShadowColor
    : DEFAULT_CONTENT_SURFACE.shadowColor;
  const shadowOpacity = clampNumber(
    obj.shadowOpacity,
    0,
    100,
    DEFAULT_CONTENT_SURFACE.shadowOpacity,
  );
  const shadowDistance = clampNumber(
    obj.shadowDistance,
    0,
    80,
    DEFAULT_CONTENT_SURFACE.shadowDistance,
  );
  const shadowAngle = clampNumber(
    obj.shadowAngle,
    0,
    360,
    DEFAULT_CONTENT_SURFACE.shadowAngle,
  );
  const shadowBlur = clampNumber(
    obj.shadowBlur,
    0,
    120,
    DEFAULT_CONTENT_SURFACE.shadowBlur,
  );
  const shadowSpread = clampNumber(
    obj.shadowSpread,
    -40,
    60,
    DEFAULT_CONTENT_SURFACE.shadowSpread,
  );
  const border: SurfaceBorder =
    obj.border === "none" || obj.border === "gold" ? obj.border : "subtle";
  const padding: SurfacePadding =
    obj.padding === "compact" || obj.padding === "spacious"
      ? obj.padding
      : "normal";
  const width: SurfaceWidth =
    obj.width === "narrow" || obj.width === "standard" ? obj.width : "full";
  const marginY = clampNumber(
    obj.marginY,
    0,
    120,
    DEFAULT_CONTENT_SURFACE.marginY,
  );
  const marginX = clampNumber(
    obj.marginX,
    0,
    160,
    DEFAULT_CONTENT_SURFACE.marginX,
  );

  return {
    enabled,
    includeHeading,
    background,
    customColor,
    borderRadius,
    shadow,
    shadowColor,
    shadowOpacity,
    shadowDistance,
    shadowAngle,
    shadowBlur,
    shadowSpread,
    border,
    padding,
    width,
    marginY,
    marginX,
  };
}
