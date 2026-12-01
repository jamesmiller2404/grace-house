import type { CollectionConfig } from "payload";
import { contentBlocksField } from "@/payload/fields/ContentBlocks";
import { contentSurfaceField } from "@/payload/fields/ContentSurface";

/**
 * The "What is Grace House" homepage section. Editors set one rendered title
 * and add standard Heading, Paragraph and Photo blocks in display order.
 * Only one document should exist; the site reads the first one.
 */
export const Intro: CollectionConfig = {
  slug: "intro",
  labels: {
    singular: "What is Grace House",
    plural: "What is Grace House",
  },
  access: {
    read: () => true,
    create: ({ req }) => req.user?.role === "admin" || req.user?.role === "editor",
    update: ({ req }) => req.user?.role === "admin" || req.user?.role === "editor",
    delete: ({ req }) => req.user?.role === "admin" || req.user?.role === "editor",
  },
  admin: {
    group: "Site Pages",
    useAsTitle: "title",
    defaultColumns: ["title", "updatedAt"],
    description: 'The "What is Grace House" section on the home page.',
    components: {
      beforeList: [
        { path: "./src/payload/components/DashboardListButton.tsx" },
      ],
      views: {
        edit: {
          default: {
            Component: {
              path: "./src/payload/collections/Intro/EditView.tsx",
            },
          },
        },
      },
      edit: {
        beforeDocumentControls: [
          { path: "./src/payload/collections/Intro/CancelToDashboardButton.tsx" },
          { path: "./src/payload/collections/Intro/DoneToListButton.tsx" },
        ],
      },
    },
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      label: false,
      admin: {
        placeholder: "Page title...",
        description: "The title displayed above this section's content.",
      },
    },
    contentSurfaceField(),
    contentBlocksField({
      description:
        "Add headings, paragraphs, photos, videos, and divider graphics in the order they should appear.",
      richTextClassName: "gh-intro-paragraph-input",
    }),
  ],
};
