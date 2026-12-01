import React from "react";
import {
  buildSurfaceBoxShadow,
  type ContentSurfaceConfig,
} from "@/lib/contentSurface";

export type ContentSurfaceProps = {
  surface?: ContentSurfaceConfig;
  children: React.ReactNode;
  /** Optional extra classes applied when the surface card is enabled (e.g. "mt-8"). */
  className?: string;
};

const BG_CLASSES = {
  white: "bg-white",
  cream: "bg-cream",
  sand: "bg-sand",
  custom: "",
} as const;

const RADIUS_CLASSES = {
  none: "rounded-none",
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
} as const;

const BORDER_CLASSES = {
  none: "",
  subtle: "border border-anchor/15",
  gold: "border border-gold/60",
} as const;

const PADDING_CLASSES = {
  compact: "p-5 sm:p-7",
  normal: "p-6 sm:p-10 md:p-12",
  spacious: "p-8 sm:p-12 md:p-16",
} as const;

const WIDTH_CLASSES = {
  narrow: "mx-auto max-w-3xl",
  standard: "mx-auto max-w-4xl",
  full: "w-full",
} as const;

/**
 * Reusable elevated background card wrapper. Renders children transparently
 * when `surface.enabled` is false so pages without a surface stay untouched.
 */
export default function ContentSurface({
  surface,
  children,
  className = "",
}: ContentSurfaceProps) {
  if (!surface?.enabled) {
    return <>{children}</>;
  }

  const bgClass = BG_CLASSES[surface.background];
  const radiusClass = RADIUS_CLASSES[surface.borderRadius];
  const borderClass = BORDER_CLASSES[surface.border];
  const paddingClass = PADDING_CLASSES[surface.padding];
  const widthClass = WIDTH_CLASSES[surface.width];
  const boxShadow = buildSurfaceBoxShadow(surface);

  const inlineStyle: React.CSSProperties = {
    ...(surface.background === "custom"
      ? { backgroundColor: surface.customColor || "#ffffff" }
      : {}),
    ...(boxShadow ? { boxShadow } : {}),
  };

  return (
    <div
      className={`${bgClass} ${radiusClass} ${borderClass} ${paddingClass} ${widthClass} ${className}`.trim()}
      style={Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined}
    >
      {children}
    </div>
  );
}
