import type { CollectionConfig } from "payload";
import { contentBlocksField } from "@/payload/fields/ContentBlocks";
import { contentSurfaceField } from "@/payload/fields/ContentSurface";

/**
 * Feeding the Streets page content — Title plus an ordered stack of
 * heading/paragraph/photo blocks managed in the admin panel
 * (/admin/collections/feeding-the-streets).
 *
 * Only one document should exist here; the site reads the first one.
 */
export const FeedingTheStreets: CollectionConfig = {
  slug: "feeding-the-streets",
  labels: {
    singular: "Feeding the Streets",
    plural: "Feeding the Streets",
  },
  // Public site content — allow anonymous reads of the REST API.
  // (The site itself reads through the Local API, which bypasses
  // access control; this opens the public /api/feeding-the-streets endpoint.)
  access: {
    read: () => true,
    create: ({ req }) =>
      req.user?.role === "admin" || req.user?.role === "editor",
    update: ({ req }) =>
      req.user?.role === "admin" || req.user?.role === "editor",
    delete: ({ req }) =>
      req.user?.role === "admin" || req.user?.role === "editor",
  },
  admin: {
    group: "Community & Content",
    useAsTitle: "title",
    defaultColumns: ["title", "updatedAt"],
    description:
      "The Title and heading/paragraph/photo blocks shown on the Feeding the Streets page (/feeding-the-streets).",
    components: {
      beforeList: [
        { path: "./src/payload/components/DashboardListButton.tsx" },
      ],
      views: {
        edit: {
          default: {
            Component: {
              path: "./src/payload/collections/CustomPages/EditView.tsx",
            },
          },
        },
      },
      edit: {
        beforeDocumentControls: [
          {
            path: "./src/payload/collections/CustomPages/CancelToDashboardButton.tsx",
          },
          {
            path: "./src/payload/collections/CustomPages/DoneToListButton.tsx",
          },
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
        placeholder: "Title...",
        description:
          "The page heading (e.g. \"Feeding the Streets\") and breadcrumb label.",
      },
    },
    contentSurfaceField(),
    contentBlocksField({
      pluralLabel: "Content Blocks",
      description:
        "Add headings, paragraphs, photos, videos, and divider graphics in the order they should appear on the page.",
      richTextClassName: "gh-feeding-paragraph-input",
      includeLegacyLinks: true,
    }),
  ],
};