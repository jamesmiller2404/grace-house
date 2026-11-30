"use client";

import { useFormFields, useField } from "@payloadcms/ui";
import type { NumberFieldClientProps } from "payload";
import React, { useCallback, useEffect, useRef, useState } from "react";

/**
 * Admin component for `ImagePositionField` (./index.ts), attached to a
 * collection's `imagePositionY` field (Events, Stories, ...).
 *
 * Shows a preview window at the frame's aspect ratio — matching the page's
 * image container — with the currently selected image scaled to fill
 * ("cover") it. Dragging the image with the mouse or a finger moves the
 * visible crop, mirroring exactly how the page will render the image with
 * `object-position: ${x}% ${y}%`. The drag is clamped to the image's real
 * overflow per axis, so the frame can never show empty space.
 *
 * The frame aspect ratio and the sibling field names are configurable per
 * collection through the field's `clientProps` (see ImagePositionOptions in
 * ./index.ts); the defaults match the Events collection.
 *
 * The image itself is read from the sibling upload field's form state (a
 * media id, since the relation holds a single image) and its url/width/
 * height come from the public /api/media REST endpoint.
 */

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const styles: Record<string, React.CSSProperties> = {
  window: {
    position: "relative",
    width: "100%",
    maxWidth: 560,
    overflow: "hidden",
    borderRadius: "var(--style-radius-m, 4px)",
    border: "1px solid var(--theme-elevation-150)",
    background:
      "var(--gh-ev-placeholder, linear-gradient(126deg, #535353, #202020))",
    touchAction: "none",
    cursor: "grab",
    userSelect: "none",
    WebkitUserSelect: "none",
  },
  windowDragging: { cursor: "grabbing" },
  image: {
    position: "absolute",
    pointerEvents: "none",
    display: "block",
    // Payload's admin CSS ships a global `img { max-width: 100%; height: auto }`
    // reset that would clamp this preview image to the frame's width and
    // squeeze wide (landscape) photos, which also shifts them off-center.
    // The preview deliberately renders the image larger than the frame on one
    // axis so it can be dragged, so opt out of that cap.
    maxWidth: "none",
    maxHeight: "none",
  },
  empty: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    textAlign: "center",
    fontSize: 32.5,
    color: "var(--theme-elevation-500)",
  },
  hint: {
    marginTop: 4,
    fontSize: 12,
    color: "var(--theme-elevation-500)",
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: "var(--theme-error, #b91c1c)",
  },
};

/** Read the media id from the sibling upload field's form state. */
function mediaIdFromFormState(
  fields: Record<string, { value?: unknown }>,
  imageFieldName: string,
): number | undefined {
  const value = fields?.[imageFieldName]?.value;
  const unwrap = (candidate: unknown): number | undefined => {
    if (typeof candidate === "number") return candidate;
    if (typeof candidate === "string" && candidate !== "") {
      return Number(candidate);
    }
    return undefined;
  };
  const direct = unwrap(value);
  if (direct !== undefined) return direct;
  // hasMany-style { relationTo, value } — harmless to also handle.
  if (value && typeof value === "object") {
    return unwrap((value as { value?: unknown }).value);
  }
  return undefined;
}

type MediaInfo = { url: string; width?: number | null; height?: number | null };

/**
 * Props a field config forwards through `admin.components.Field.clientProps`
 * (see ImagePositionOptions in ./index.ts). All optional; the defaults match
 * the Events collection.
 */
type ImagePositionClientProps = {
  /**
   * CSS aspect-ratio of the preview frame. Pass "auto" to match the selected
   * photo's natural aspect ratio (for uncropped block photos). Defaults to "16 / 10".
   */
  aspectRatio?: string;
  /** Name of the sibling upload field holding the image. Defaults to "image". */
  imageField?: string;
  /** Path of the sibling number field holding the horizontal position. Defaults to "imagePositionX". */
  xField?: string;
  /** Optional path of a sibling number field holding zoom percentage (100-250). */
  zoomField?: string;
  /** When true, hide the preview box until an image is selected (useful inside block arrays). */
  hideWhenEmpty?: boolean;
};

const ImagePositionField: React.FC<
  NumberFieldClientProps & ImagePositionClientProps
> = ({
  path,
  field,
  aspectRatio: aspectRatioProp,
  imageField: imageFieldName = "image",
  xField: xFieldName = "imagePositionX",
  zoomField: zoomFieldName,
  hideWhenEmpty = false,
}) => {
  // Resolve sibling fields relative to this field's location.
  // This supports both root-level fields and fields inside arrays.
  const parentPath = path.includes(".")
    ? path.slice(0, path.lastIndexOf(".") + 1)
    : "";

  const imageFieldPath = `${parentPath}${imageFieldName}`;
  const xFieldPath = `${parentPath}${xFieldName}`;
  const zoomFieldPath = zoomFieldName ? `${parentPath}${zoomFieldName}` : "";
  const isAutoAspect = aspectRatioProp === "auto";
  // The frame the preview mimics — must match the frontend's image container.
  const fallbackAspectRatio = isAutoAspect ? "16 / 10" : (aspectRatioProp ?? "16 / 10");
  // The two saved percentages. This component is attached to imagePositionY
  // and also drives the hidden imagePositionX sibling field.
  const yField = useField<number>({ path });
  const xField = useField<number>({ path: xFieldPath });
  const zField = useField<number>({ path: zoomFieldPath || path });
  // The sibling upload field's value (a media id), re-read whenever the
  // admin picks a different image or the form hydrates.
  const imageId = useFormFields((fields) =>
    mediaIdFromFormState(fields[0], imageFieldPath),
  );

  const [mediaState, setMediaState] = useState<{
    id: number | undefined;
    info?: MediaInfo;
    error?: boolean;
  }>({ id: undefined });
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(false);

  // Only show media/error info that matches the currently selected image,
  // so a stale fetch for a since-replaced image never flashes through.
  const media =
    imageId !== undefined && mediaState.id === imageId
      ? mediaState.info
      : undefined;
  const fetchError =
    imageId !== undefined && mediaState.id === imageId && mediaState.error;

  const windowRef = useRef<HTMLDivElement | null>(null);
  const dragStart = useRef({
    pointerX: 0,
    pointerY: 0,
    xPercent: 50,
    yPercent: 50,
  });

  const xPercent = clamp(xField.value ?? 50, 0, 100);
  const yPercent = clamp(yField.value ?? 50, 0, 100);
  const zoomPercent = zoomFieldName ? clamp(zField.value ?? 100, 100, 250) : 100;

  // Track the selected image: whenever the sibling `image` field's value
  // changes (or on first load), fetch its url and intrinsic dimensions.
  useEffect(() => {
    if (imageId === undefined || Number.isNaN(imageId)) return;
    let cancelled = false;
    fetch(`/api/media/${imageId}`, { credentials: "include" })
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(String(res.status))),
      )
      .then((doc) => {
        if (cancelled) return;
        setMediaState({
          id: imageId,
          info: doc?.url
            ? { url: doc.url, width: doc.width, height: doc.height }
            : undefined,
        });
      })
      .catch(() => {
        if (!cancelled) setMediaState({ id: imageId, error: true });
      });
    return () => {
      cancelled = true;
    };
    // imageId is intentionally the trigger: fetching whenever the admin
    // picks a different image (or the form hydrates an existing event).
  }, [imageId]);

  // Measure the preview window (responsive admin column widths).
  useEffect(() => {
    const element = windowRef.current;
    if (!element) return;
    const measure = () =>
      setWindowSize({
        width: element.clientWidth,
        height: element.clientHeight,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [media]);

  // How the image is laid out to cover the 16:10 window — identical to
  // CSS object-fit: cover (this is what the event page renders).
  const layout = (() => {
    if (!media?.width || !media.height || !windowSize.width) return undefined;
    const scale = Math.max(
      windowSize.width / media.width,
      windowSize.height / media.height,
    );
    return {
      width: media.width * scale,
      height: media.height * scale,
      overflowX: Math.max(0, media.width * scale - windowSize.width),
      overflowY: Math.max(0, media.height * scale - windowSize.height),
    };
  })();

  const zoomScale = zoomPercent / 100;
  // Effective draggable overflow in pixels at the current zoom level.
  // Because CSS applies object-position: x% y% and then transform: scale(z)
  // around transform-origin: x% y%, the scaled image's total pan range is
  // exactly (width * z - frameWidth) on X and (height * z - frameHeight) on Y.
  const effectiveOverflowX = layout
    ? Math.max(0, layout.width * zoomScale - windowSize.width)
    : 0;
  const effectiveOverflowY = layout
    ? Math.max(0, layout.height * zoomScale - windowSize.height)
    : 0;

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!layout) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStart.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        xPercent,
        yPercent,
      };
      setDragging(true);
    },
    [layout, xPercent, yPercent],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging || !layout) return;
      // Dragging the image right/down moves the visible crop left/up:
      // object-position percentages move opposite to the pointer.
      const dx = event.clientX - dragStart.current.pointerX;
      const dy = event.clientY - dragStart.current.pointerY;
      // An axis without overflow (even after zoom) has no room to move.
      const nextX =
        effectiveOverflowX > 0.5
          ? clamp(
              dragStart.current.xPercent - (dx / effectiveOverflowX) * 100,
              0,
              100,
            )
          : 50;
      const nextY =
        effectiveOverflowY > 0.5
          ? clamp(
              dragStart.current.yPercent - (dy / effectiveOverflowY) * 100,
              0,
              100,
            )
          : 50;
      xField.setValue(Math.round(nextX * 10) / 10);
      yField.setValue(Math.round(nextY * 10) / 10);
    },
    [dragging, layout, effectiveOverflowX, effectiveOverflowY, xField, yField],
  );

  const onPointerEnd = useCallback(() => setDragging(false), []);

  const descriptionText =
    typeof field?.admin?.description === "string"
      ? field.admin.description
      : undefined;

  if (hideWhenEmpty && (imageId === undefined || Number.isNaN(imageId))) {
    return null;
  }

  const aspectRatio =
    isAutoAspect && media?.width && media?.height
      ? `${media.width} / ${media.height}`
      : fallbackAspectRatio;

  // Keep tall portrait auto-aspect previews comfortable inside block arrays
  // (capped at 480px tall) while preserving the exact natural aspect ratio.
  const previewMaxWidth =
    isAutoAspect && media?.width && media?.height
      ? Math.min(560, Math.max(220, Math.round((480 * media.width) / media.height)))
      : 560;

  return (
    <div className="field-type number">
      <div
        ref={windowRef}
        onPointerCancel={onPointerEnd}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        style={{
          ...styles.window,
          maxWidth: previewMaxWidth,
          aspectRatio,
          ...(dragging ? styles.windowDragging : undefined),
        }}
      >
        {media && layout && (
          <img
            alt=""
            draggable={false}
            src={media.url}
            style={{
              ...styles.image,
              width: layout.width,
              height: layout.height,
              // Mirrors object-position: x% aligns x% of the image with
              // x% of the window — the same math the event page renders.
              left: -(layout.overflowX * xPercent) / 100,
              top: -(layout.overflowY * yPercent) / 100,
              transform: zoomPercent > 100 ? `scale(${zoomPercent / 100})` : undefined,
              transformOrigin: `${xPercent}% ${yPercent}%`,
            }}
          />
        )}
        {!media && <div style={styles.empty}>Image</div>}
      </div>
      {media && layout && zoomFieldName && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginTop: 8,
            maxWidth: previewMaxWidth,
          }}
        >
          <label
            htmlFor={`field-${zoomFieldPath}`}
            style={{ fontSize: 12, fontWeight: 600, minWidth: 74 }}
          >
            Zoom: {zoomPercent}%
          </label>
          <input
            id={`field-${zoomFieldPath}`}
            type="range"
            min={100}
            max={250}
            step={1}
            value={zoomPercent}
            onChange={(e) => zField.setValue(Number(e.target.value))}
            style={{ flex: 1, cursor: "pointer" }}
          />
          {zoomPercent !== 100 && (
            <button
              type="button"
              onClick={() => zField.setValue(100)}
              style={{
                fontSize: 12,
                padding: "3px 8px",
                borderRadius: 4,
                border: "1px solid var(--theme-elevation-250)",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          )}
        </div>
      )}
      {media && layout && (
        <div className="gh-image-position-description" style={{ marginTop: 4, fontSize: 12 }}>
          Drag the image with your mouse or finger to set its position in the
          image frame on the page
          {effectiveOverflowY > 0.5 ? " (up/down)" : ""}
          {effectiveOverflowX > 0.5 ? " (left/right)" : ""}
          {effectiveOverflowX <= 0.5 && effectiveOverflowY <= 0.5
            ? zoomFieldName
              ? ". This image fills the frame exactly — zoom in to reposition"
              : ". This image fills the frame exactly — no adjustment needed"
            : ""}
          .
        </div>
      )}
      {fetchError && (
        <div style={styles.error}>
          Could not load the selected image for positioning.
        </div>
      )}
      {descriptionText && (
        <div className="field-description">{descriptionText}</div>
      )}
    </div>
  );
};

export default ImagePositionField;
