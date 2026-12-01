import type { Field, GroupField } from "payload";

export type ContentSurfaceFieldOptions = {
  /**
   * Show the "Include page heading inside card" checkbox. Enabled by default
   * on collections whose heading sits directly above the content blocks
   * (Mission, Custom Pages, Feeding the Streets, Intro); disabled on Donate
   * and Stories where the card wraps the blocks section below other elements.
   */
  showIncludeHeading?: boolean;
  /** Optional custom label for the admin group heading. */
  label?: string;
  /** Optional helper description shown under the group heading. */
  description?: string;
};

const isEnabled = (siblingData: unknown): boolean =>
  (siblingData as { enabled?: boolean } | null | undefined)?.enabled === true;

const isCustomBg = (siblingData: unknown): boolean => {
  const s = siblingData as
    | { enabled?: boolean; background?: string }
    | null
    | undefined;
  return s?.enabled === true && s?.background === "custom";
};

const isCustomShadow = (siblingData: unknown): boolean => {
  const s = siblingData as
    | { enabled?: boolean; shadow?: string }
    | null
    | undefined;
  return s?.enabled === true && s?.shadow === "custom";
};

/**
 * Reusable opt-in "Content Background Card" group field. Off by default so
 * existing pages remain untouched until an editor enables it.
 */
export function contentSurfaceField(
  options: ContentSurfaceFieldOptions = {},
): GroupField {
  const {
    showIncludeHeading = true,
    label = "Content Background Card",
    description = "Optionally wrap the page content in an elevated background card with rounded corners and a customizable drop shadow.",
  } = options;

  const fields: Field[] = [
    {
      name: "enabled",
      type: "checkbox",
      label: "Wrap content in a background card",
      defaultValue: false,
      admin: {
        description:
          "Adds a rounded background panel with a drop shadow behind the page contents.",
      },
    },
    {
      name: "surfacePreview",
      type: "ui",
      admin: {
        condition: (_data, siblingData) => isEnabled(siblingData),
        components: {
          Field: {
            path: "./src/payload/fields/ContentSurface/SurfacePreviewField.tsx",
          },
        },
      },
    },
    ...(showIncludeHeading
      ? ([
          {
            name: "includeHeading",
            type: "checkbox",
            label: "Include page heading inside card",
            defaultValue: false,
            admin: {
              description:
                "Place the page title and gold accent bar inside the background card instead of above it.",
              condition: (_data, siblingData) => isEnabled(siblingData),
            },
          },
        ] satisfies Field[])
      : []),
    {
      name: "background",
      type: "select",
      label: "Background Color",
      defaultValue: "white",
      options: [
        { label: "White", value: "white" },
        { label: "Warm Cream", value: "cream" },
        { label: "Soft Sand", value: "sand" },
        { label: "Custom", value: "custom" },
      ],
      admin: {
        description: "Choose a brand-matched surface or pick a custom tint.",
        condition: (_data, siblingData) => isEnabled(siblingData),
        custom: { mode: "background", defaultValue: "white" },
        components: {
          Field: {
            path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
          },
        },
      },
    },
    {
      name: "customColor",
      type: "text",
      label: "Custom Background Color",
      defaultValue: "#ffffff",
      admin: {
        description:
          "Use a light background color so body text remains crisp and readable.",
        condition: (_data, siblingData) => isCustomBg(siblingData),
        custom: { defaultHex: "#ffffff" },
        components: {
          Field: {
            path: "./src/payload/fields/ContentSurface/SurfaceColorField.tsx",
          },
        },
      },
    },
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isEnabled(siblingData),
      },
      fields: [
        {
          name: "borderRadius",
          type: "select",
          label: "Rounded Corners",
          defaultValue: "md",
          options: [
            { label: "Square", value: "none" },
            { label: "Small", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Large", value: "lg" },
          ],
          admin: {
            custom: { mode: "borderRadius", defaultValue: "md" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
              },
            },
          },
        },
        {
          name: "shadow",
          type: "select",
          label: "Drop Shadow",
          defaultValue: "md",
          options: [
            { label: "None", value: "none" },
            { label: "Subtle", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Deep", value: "lg" },
            { label: "Custom", value: "custom" },
          ],
          admin: {
            description:
              'Pick a preset or choose "Custom" for full opacity, distance, angle, blur, and spread controls.',
            custom: { mode: "shadow", defaultValue: "md" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
              },
            },
          },
        },
      ],
    },
    // --- Fine-grained Custom Drop Shadow Controls ---
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isCustomShadow(siblingData),
      },
      fields: [
        {
          name: "shadowColor",
          type: "text",
          label: "Shadow Color",
          defaultValue: "#18121e",
          admin: {
            custom: { defaultHex: "#18121e" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceColorField.tsx",
              },
            },
          },
        },
        {
          name: "shadowOpacity",
          type: "number",
          label: "Shadow Opacity",
          min: 0,
          max: 100,
          defaultValue: 32,
          admin: {
            description: "0% is invisible, 100% is solid.",
            custom: { min: 0, max: 100, step: 1, defaultValue: 32, unit: "%" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
      ],
    },
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isCustomShadow(siblingData),
      },
      fields: [
        {
          name: "shadowDistance",
          type: "number",
          label: "Distance",
          min: 0,
          max: 80,
          defaultValue: 12,
          admin: {
            description: "How far the shadow is offset from the card.",
            custom: { min: 0, max: 80, step: 1, defaultValue: 12, unit: "px" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
        {
          name: "shadowAngle",
          type: "number",
          label: "Angle",
          min: 0,
          max: 360,
          defaultValue: 90,
          admin: {
            description: "Direction of shadow offset (90° = straight down, 135° = down-left, 45° = down-right).",
            custom: { min: 0, max: 360, step: 1, defaultValue: 90, unit: "°" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
      ],
    },
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isCustomShadow(siblingData),
      },
      fields: [
        {
          name: "shadowBlur",
          type: "number",
          label: "Blur",
          min: 0,
          max: 120,
          defaultValue: 28,
          admin: {
            description: "Softness of the shadow edges (0px = crisp, higher = softer).",
            custom: { min: 0, max: 120, step: 1, defaultValue: 28, unit: "px" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
        {
          name: "shadowSpread",
          type: "number",
          label: "Spread",
          min: -40,
          max: 60,
          defaultValue: 0,
          admin: {
            description: "Positive expands the shadow outward; negative pulls it inward.",
            custom: { min: -40, max: 60, step: 1, defaultValue: 0, unit: "px" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
      ],
    },
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isEnabled(siblingData),
      },
      fields: [
        {
          name: "border",
          type: "select",
          label: "Border",
          defaultValue: "subtle",
          options: [
            { label: "None", value: "none" },
            { label: "Subtle", value: "subtle" },
            { label: "Gold Accent", value: "gold" },
          ],
          admin: {
            custom: { mode: "border", defaultValue: "subtle" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
              },
            },
          },
        },
        {
          name: "padding",
          type: "select",
          label: "Inner Padding",
          defaultValue: "normal",
          options: [
            { label: "Compact", value: "compact" },
            { label: "Normal", value: "normal" },
            { label: "Spacious", value: "spacious" },
          ],
          admin: {
            custom: { mode: "padding", defaultValue: "normal" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
              },
            },
          },
        },
        {
          name: "width",
          type: "select",
          label: "Card Width",
          defaultValue: "full",
          options: [
            { label: "Narrow", value: "narrow" },
            { label: "Standard", value: "standard" },
            { label: "Full", value: "full" },
          ],
          admin: {
            custom: { mode: "width", defaultValue: "full" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceOptionField.tsx",
              },
            },
          },
        },
      ],
    },
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => isEnabled(siblingData),
      },
      fields: [
        {
          name: "marginY",
          type: "number",
          label: "Vertical Outer Margin",
          min: 0,
          max: 120,
          defaultValue: 0,
          admin: {
            description: "Extra space above and below the background card (0–120px).",
            custom: { min: 0, max: 120, step: 2, defaultValue: 0, unit: "px" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
        {
          name: "marginX",
          type: "number",
          label: "Horizontal Outer Margin",
          min: 0,
          max: 160,
          defaultValue: 0,
          admin: {
            description: "Extra space to the left and right of the background card (0–160px).",
            custom: { min: 0, max: 160, step: 2, defaultValue: 0, unit: "px" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentSurface/SurfaceSliderField.tsx",
              },
            },
          },
        },
      ],
    },
  ];

  return {
    name: "contentSurface",
    type: "group",
    label,
    admin: {
      description,
    },
    fields,
  };
}
