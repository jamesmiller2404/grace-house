import type { ArrayField, Field } from "payload";
import { BlockTypeButtonsField } from "@/payload/fields/BlockTypeButtons";
import { DividerBlockFields } from "@/payload/fields/DividerImage";
import { PhotoBlockFramingFields } from "@/payload/fields/ImagePosition";
import { isValidVideoUrl } from "@/lib/videoEmbed";

export type ContentBlocksFieldOptions = {
  /** Array field name in the collection (defaults to "blocks"; Stories uses "body"). */
  name?: string;
  /** Optional explicit admin label for the array field. */
  label?: string;
  /** Optional admin className applied to the array wrapper. */
  arrayClassName?: string;
  /** Singular label shown on the admin add button (defaults to "Block"). */
  singularLabel?: string;
  /** Plural label shown above the array (defaults to "Blocks"). */
  pluralLabel?: string;
  /** Helper description shown under the array heading. */
  description?: string;
  /** Optional className applied to the Paragraph rich-text editor. */
  richTextClassName?: string;
  /** Default horizontal alignment for blocks (e.g. "center" for Stories, "left" otherwise). */
  defaultBlockAlign?: "left" | "center" | "right";
  /** Default value for the Photo border checkbox (defaults to true). */
  defaultPhotoBorder?: boolean;
  /** Keep hidden legacy linkLabel/linkHref columns on Donate & Feeding the Streets. */
  includeLegacyLinks?: boolean;
  /** Require non-empty text on Heading blocks. */
  requireHeadingText?: boolean;
  /** Require an uploaded image on Photo blocks. */
  requirePhotoImage?: boolean;
};

const blockType = (siblingData: unknown): string =>
  (siblingData as { type?: string } | null | undefined)?.type ?? "Paragraph";

/**
 * Standardized Payload array field for Heading, Paragraph, Photo, Video,
 * Divider, Button/CTA, Callout/Quote, Image+Text, and Spacer blocks across
 * all site collections.
 */
export function contentBlocksField(
  options: ContentBlocksFieldOptions = {},
): ArrayField {
  const {
    name = "blocks",
    label,
    arrayClassName,
    singularLabel = "Block",
    pluralLabel = "Blocks",
    description = "Add headings, paragraphs, photos, videos, callouts, buttons, side-by-side image+text sections, spacers, and dividers in the order they should appear on the page.",
    richTextClassName = "gh-block-paragraph-input",
    defaultBlockAlign = "left",
    defaultPhotoBorder = true,
    includeLegacyLinks = false,
    requireHeadingText = false,
    requirePhotoImage = false,
  } = options;

  const fields: Field[] = [
    {
      ...BlockTypeButtonsField({
        name: "type",
        options: [
          { label: "Heading", value: "Heading" },
          { label: "Paragraph", value: "Paragraph" },
          { label: "Photo", value: "Photo" },
          { label: "Video", value: "Video" },
          { label: "Image + Text", value: "ImageText" },
          { label: "Callout / Quote", value: "Callout" },
          { label: "Button / CTA", value: "Button" },
          { label: "Divider", value: "Divider" },
          { label: "Spacer", value: "Spacer" },
        ],
        defaultValue: "Paragraph",
        required: true,
      }),
    },
    ...DividerBlockFields(),

    // --- Heading ---
    {
      name: "text",
      type: "textarea",
      label: false,
      admin: {
        placeholder: "Heading...",
        description: "The heading text.",
        condition: (_data, siblingData) => blockType(siblingData) === "Heading",
        components: {
          Field: { path: "./src/payload/fields/BlockTextInput/Field.tsx" },
        },
      },
      ...(requireHeadingText
        ? {
            validate: (
              value: unknown,
              { siblingData }: { siblingData?: unknown },
            ) =>
              blockType(siblingData) !== "Heading" ||
              (typeof value === "string" && value.trim().length > 0)
                ? true
                : "Enter text for this Heading block.",
          }
        : {}),
    },

    // --- Photo & Image+Text upload + framing ---
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: false,
      admin: {
        components: {
          Field: {
            path: "./src/payload/fields/MediaPickerUploadField.tsx",
          },
        },
        className: "gh-block-photo-input",
        description: "Choose the photo shown by this block.",
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t === "Photo" || t === "ImageText";
        },
      },
      ...(requirePhotoImage
        ? {
            validate: (
              value: unknown,
              { siblingData }: { siblingData?: unknown },
            ) =>
              blockType(siblingData) !== "Photo" || value
                ? true
                : "Choose a photo for this Photo block.",
          }
        : {}),
    },
    ...PhotoBlockFramingFields(),
    {
      name: "showBorder",
      type: "checkbox",
      label: "Show photo border",
      defaultValue: defaultPhotoBorder,
      admin: {
        description: "Draw the signature border frame around this photo.",
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t === "Photo" || t === "ImageText";
        },
      },
    },

    // --- Rich-text body (Paragraph, Callout, Image+Text) ---
    {
      name: "content",
      type: "richText",
      label: false,
      admin: {
        className: richTextClassName,
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t === "Paragraph" || t === "Callout" || t === "ImageText";
        },
      },
    },
    {
      name: "dropCap",
      type: "checkbox",
      label: "Drop cap first letter",
      defaultValue: false,
      admin: {
        description:
          "Style the first letter of the first word in this paragraph as a drop cap.",
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t === "Paragraph" || t === "ImageText";
        },
      },
    },

    // --- Callout attribution ---
    {
      name: "calloutAttribution",
      type: "text",
      label: "Attribution (optional)",
      admin: {
        placeholder: "e.g. Proverbs 3:5–6 or — Grace House Graduate",
        description: "Optional author, scripture reference, or source shown under the quote.",
        condition: (_data, siblingData) => blockType(siblingData) === "Callout",
      },
    },

    // --- Button / CTA ---
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => blockType(siblingData) === "Button",
      },
      fields: [
        {
          name: "buttonLabel",
          type: "text",
          label: "Button Label",
          admin: {
            placeholder: "e.g. Donate Now, Apply Today, Learn More",
          },
          validate: (
            value: unknown,
            { siblingData }: { siblingData?: unknown },
          ) =>
            blockType(siblingData) !== "Button" ||
            (typeof value === "string" && value.trim().length > 0)
              ? true
              : "Enter a label for this Button block.",
        },
        {
          name: "buttonUrl",
          type: "text",
          label: "Button Link URL",
          admin: {
            placeholder: "/support, https://..., tel:..., or mailto:...",
          },
          validate: (
            value: unknown,
            { siblingData }: { siblingData?: unknown },
          ) =>
            blockType(siblingData) !== "Button" ||
            (typeof value === "string" && value.trim().length > 0)
              ? true
              : "Enter a destination URL for this Button block.",
        },
      ],
    },
    {
      name: "buttonNewTab",
      type: "checkbox",
      label: "Open link in a new tab",
      defaultValue: false,
      admin: {
        condition: (_data, siblingData) => blockType(siblingData) === "Button",
      },
    },

    // --- Video ---
    {
      name: "videoUrl",
      type: "text",
      label: "Video Link",
      admin: {
        components: {
          Field: {
            path: "./src/payload/fields/YouTubeUrlField.tsx",
          },
        },
        placeholder:
          "https://www.youtube.com/watch?v=... or https://vimeo.com/...",
        description: "Paste a YouTube or Vimeo video link.",
        condition: (_data, siblingData) => blockType(siblingData) === "Video",
      },
      validate: (
        value: unknown,
        { siblingData }: { siblingData?: unknown },
      ) =>
        blockType(siblingData) !== "Video" ||
        (typeof value === "string" && isValidVideoUrl(value))
          ? true
          : "Enter a valid YouTube or Vimeo link for this Video block.",
    },
    {
      name: "caption",
      type: "text",
      label: "Caption (optional)",
      admin: {
        placeholder: "Descriptive text shown below the photo or video...",
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t === "Photo" || t === "Video" || t === "ImageText";
        },
      },
    },

    // --- Spacer ---
    {
      name: "spacerSize",
      type: "select",
      label: "Spacer Height",
      defaultValue: "medium",
      options: [
        { label: "Small", value: "small" },
        { label: "Medium", value: "medium" },
        { label: "Large", value: "large" },
      ],
      admin: {
        description: "Vertical breathing room added between surrounding blocks.",
        condition: (_data, siblingData) => blockType(siblingData) === "Spacer",
        custom: { mode: "spacerSize", defaultValue: "medium" },
        components: {
          Field: {
            path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
          },
        },
      },
    },

    // --- Legacy hidden link columns (preserved for Donate & Feeding the Streets) ---
    ...(includeLegacyLinks
      ? ([
          {
            name: "linkLabel",
            type: "text",
            label: "Link Text (optional)",
            admin: {
              hidden: true,
              condition: (_data, siblingData) =>
                blockType(siblingData) !== "Photo",
            },
          },
          {
            name: "linkHref",
            type: "text",
            label: "Link URL (optional)",
            admin: {
              hidden: true,
              condition: (_data, siblingData) =>
                blockType(siblingData) !== "Photo",
            },
          },
        ] satisfies Field[])
      : []),

    // --- Layout & Style Options Row ---
    {
      type: "row",
      admin: {
        condition: (_data, siblingData) => {
          const t = blockType(siblingData);
          return t !== "Divider" && t !== "Spacer";
        },
      },
      fields: [
        {
          name: "blockAlign",
          type: "select",
          label: "Block Alignment",
          defaultValue: defaultBlockAlign,
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
          admin: {
            description: "Horizontal placement of this block on the page.",
            condition: (_data, siblingData) => {
              const t = blockType(siblingData);
              return t !== "Divider" && t !== "Spacer" && t !== "ImageText";
            },
            custom: { mode: "blockAlign", defaultValue: defaultBlockAlign },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "imageSide",
          type: "select",
          label: "Image Side",
          defaultValue: "left",
          options: [
            { label: "Image Left", value: "left" },
            { label: "Image Right", value: "right" },
          ],
          admin: {
            description: "Which side the photo sits on (stacks automatically on mobile).",
            condition: (_data, siblingData) =>
              blockType(siblingData) === "ImageText",
            custom: { mode: "imageSide", defaultValue: "left" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "textAlign",
          type: "select",
          label: "Paragraph Justification",
          defaultValue: "left",
          options: [
            { label: "Left Justified", value: "left" },
            { label: "Justified", value: "justify" },
            { label: "Right Justified", value: "right" },
          ],
          admin: {
            description: "Alignment of sentences inside the paragraph.",
            condition: (_data, siblingData) => {
              const t = blockType(siblingData);
              return t === "Paragraph" || t === "ImageText";
            },
            custom: { mode: "textAlign", defaultValue: "left" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "textWidth",
          type: "select",
          label: "Block Width",
          defaultValue: "standard",
          options: [
            { label: "Narrow", value: "narrow" },
            { label: "Standard", value: "standard" },
            { label: "Wide", value: "wide" },
          ],
          admin: {
            description: "Width of the text or callout column.",
            condition: (_data, siblingData) => {
              const t = blockType(siblingData);
              return t === "Paragraph" || t === "Callout";
            },
            custom: { mode: "textWidth", defaultValue: "standard" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "headingSize",
          type: "select",
          label: "Heading Size",
          defaultValue: "medium",
          options: [
            { label: "Large", value: "large" },
            { label: "Medium", value: "medium" },
            { label: "Small", value: "small" },
          ],
          admin: {
            description: "Visual size of this heading.",
            condition: (_data, siblingData) =>
              blockType(siblingData) === "Heading",
            custom: { mode: "headingSize", defaultValue: "medium" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "mediaSize",
          type: "select",
          label: "Media Size",
          defaultValue: "large",
          options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
            { label: "Full", value: "full" },
          ],
          admin: {
            description: "Display width of the photo or video.",
            condition: (_data, siblingData) => {
              const t = blockType(siblingData);
              return t === "Photo" || t === "Video";
            },
            custom: { mode: "mediaSize", defaultValue: "large" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "buttonStyle",
          type: "select",
          label: "Button Style",
          defaultValue: "primary",
          options: [
            { label: "Terracotta", value: "primary" },
            { label: "Gold", value: "secondary" },
            { label: "Outline", value: "outline" },
          ],
          admin: {
            description: "Color theme of the button.",
            condition: (_data, siblingData) =>
              blockType(siblingData) === "Button",
            custom: { mode: "buttonStyle", defaultValue: "primary" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
        {
          name: "calloutStyle",
          type: "select",
          label: "Callout Style",
          defaultValue: "quote",
          options: [
            { label: "Gold Bar Quote", value: "quote" },
            { label: "Highlight Card", value: "card" },
          ],
          admin: {
            description: "Visual style for this callout or quote.",
            condition: (_data, siblingData) =>
              blockType(siblingData) === "Callout",
            custom: { mode: "calloutStyle", defaultValue: "quote" },
            components: {
              Field: {
                path: "./src/payload/fields/ContentBlocks/BlockOptionField.tsx",
              },
            },
          },
        },
      ],
    },
  ];

  return {
    name,
    type: "array",
    ...(label ? { label } : {}),
    labels: {
      singular: singularLabel,
      plural: pluralLabel,
    },
    admin: {
      ...(arrayClassName ? { className: arrayClassName } : {}),
      initCollapsed: false,
      description,
      components: {
        RowLabel: {
          path: "./src/payload/fields/ContentBlocks/RowLabel.tsx",
        },
      },
    },
    fields,
  };
}
