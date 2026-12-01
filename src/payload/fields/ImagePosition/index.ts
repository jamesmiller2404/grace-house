import type { Field, NumberField } from "payload";

/**
 * Per-collection configuration for the reusable image-position field pair.
 * These are forwarded to the admin component through the field config's
 * `clientProps` (Payload spreads a component's `clientProps` onto it as
 * top-level props), so the same component can serve any collection.
 */
export type ImagePositionOptions = {
  /**
   * CSS aspect-ratio of the frame the preview mimics. It must match the
   * aspect-ratio the frontend renders the image in, or the saved composition
   * won't match the site. Pass "auto" to match the photo's natural aspect
   * ratio (for uncropped block photos). Defaults to "16 / 10".
   */
  aspectRatio?: string;
  /**
   * Name of the sibling upload field that holds the image. Defaults to
   * "image".
   */
  imageField?: string;
  /**
   * Path of the sibling number field that holds the horizontal position.
   * Defaults to "imagePositionX".
   */
  xField?: string;
  /**
   * Optional path of a sibling number field that holds zoom percentage
   * (100-250). When provided, a zoom slider is shown below the preview.
   */
  zoomField?: string;
  /**
   * When true, hide the preview box until an image is selected (keeps empty
   * inline Photo blocks compact).
   */
  hideWhenEmpty?: boolean;
};

/**
 * Admin "image position" field pair for a collection's featured image.
 *
 * The value is stored as two plain numbers (`imagePositionX` and
 * `imagePositionY`, each 0–100, like CSS `object-position` percentages),
 * so the frontend can reproduce the saved composition exactly with
 * `object-position: ${x}% ${y}%` on the page's `object-cover` image.
 *
 * The admin panel renders `imagePositionY` as a custom component
 * (`./Field.tsx`): a preview window at the frame's aspect ratio — matching
 * the page's image container — showing the currently selected image scaled
 * to fill ("cover") it. The editor drags the image with mouse or finger to
 * set the composition; drag is clamped to the image's real overflow (a
 * width-filling image only moves up/down, a height-filling one only
 * left/right), so it can never leave empty space in the frame.
 * The companion `imagePositionX` field is `admin.hidden` — the dragger
 * keeps both values in sync.
 *
 * Callers pass their overrides (name, required, admin.description, ...) as
 * the first argument, and their collection-specific options (aspect ratio,
 * sibling field names) as the second. The custom admin component is
 * preserved even when the caller overrides `admin` — overrides are merged,
 * not allowed to clobber `components`.
 */
export function ImagePositionField(
  overrides: Partial<NumberField> = {},
  options: ImagePositionOptions = {},
): NumberField {
  const baseAdmin = {
    components: {
      Field: {
        // Path is relative to the payload config directory (grace-house/)
        // and resolved into the generated admin importMap.
        path: "./src/payload/fields/ImagePosition/Field.tsx",
        // Forwarded to the component as props (see ImagePositionOptions).
        clientProps: {
          aspectRatio: options.aspectRatio,
          imageField: options.imageField,
          xField: options.xField,
          zoomField: options.zoomField,
          hideWhenEmpty: options.hideWhenEmpty,
        },
      },
    },
  };

  return {
    type: "number",
    ...overrides,
    admin: {
      ...baseAdmin,
      ...overrides.admin,
      components: {
        ...baseAdmin.components,
        ...overrides.admin?.components,
      },
    },
  } as NumberField;
}

/**
 * Reusable zoom + X/Y framing fields for inline "Photo" blocks inside any
 * collection's `blocks` / `body` array. Preserves the photo's natural aspect
 * ratio (`aspectRatio: "auto"`) and only displays the preview window once an
 * image has been chosen.
 */
export function PhotoBlockFramingFields(): Field[] {
  const isPhoto = (
    _data: Record<string, unknown>,
    siblingData: Record<string, unknown>,
  ) => {
    const t = (siblingData as { type?: string } | null)?.type;
    return t === "Photo" || t === "ImageText";
  };

  return [
    {
      name: "imagePositionX",
      type: "number",
      label: "Image Position X (%)",
      defaultValue: 50,
      min: 0,
      max: 100,
      admin: {
        hidden: true,
        condition: isPhoto,
      },
    },
    {
      name: "imageZoom",
      type: "number",
      label: "Image Zoom (%)",
      defaultValue: 100,
      min: 100,
      max: 250,
      admin: {
        hidden: true,
        condition: isPhoto,
      },
    },
    ImagePositionField(
      {
        name: "imagePositionY",
        label: false,
        defaultValue: 50,
        min: 0,
        max: 100,
        admin: {
          condition: isPhoto,
        },
      },
      {
        aspectRatio: "auto",
        imageField: "image",
        zoomField: "imageZoom",
        hideWhenEmpty: true,
      },
    ),
  ];
}