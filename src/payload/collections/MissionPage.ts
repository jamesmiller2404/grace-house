import type { CollectionConfig } from "payload";
import { contentBlocksField } from "@/payload/fields/ContentBlocks";
import { contentSurfaceField } from "@/payload/fields/ContentSurface";

/**
 * Mission page copy — the Payload version of `missionPage` in
 * `src/content/mission.ts` (each field maps 1:1 to that file's fields).
 *
 * The admin panel (/admin/collections/mission-page) gives you:
 *  - the single Mission page document with its Title and body text
 *  - edit buttons to update what the /about/mission page shows
 *
 * Only one document should exist here; the site reads the first one.
 */
export const MissionPage: CollectionConfig = {
  slug: "mission-page",
  labels: {
    singular: "Mission Page",
    plural: "Mission",
  },
  // Public site content — allow anonymous reads of the REST API.
  // (The site itself reads through the Local API, which bypasses
  // access control; this opens the public /api/mission-page endpoint.)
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
    group: "Site Pages",
    useAsTitle: "title",
    defaultColumns: ["title"],
    description:
      "The Title and body text shown on the Mission page (/about/mission).",
    // Custom Edit view wrapper that paints the mockup frame
    // (photoshop_assets/adminPanelMockup1.png) — the same #111115 page
    // background, rounded #2d2d33 panel around the fields and #101012 input
    // boxes as the Events and Hero create/edit pages. The same elements are
    // repainted for the Light theme.
    components: {
      beforeList: [
        { path: "./src/payload/components/DashboardListButton.tsx" },
      ],
      views: {
        edit: {
          default: {
            Component: {
              path: "./src/payload/collections/MissionPage/EditView.tsx",
            },
          },
        },
      },
      // "Cancel" and "Done" buttons next to Save on the create/edit pages —
      // they render in the document controls bar (before the Save button, in
      // array order) so the bar reads "Cancel | Done | Save", exactly like
      // the Events and Hero pages. Cancel returns to the admin dashboard;
      // Done returns to the Mission Page list.
      edit: {
        beforeDocumentControls: [
          {
            path:
              "./src/payload/collections/MissionPage/CancelToDashboardButton.tsx",
          },
          {
            path: "./src/payload/collections/MissionPage/DoneToListButton.tsx",
          },
        ],
      },
    },
  },
  fields: [
    {
      type: "row",
      admin: {
        className: "gh-cp-title-row",
      },
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          // Placeholder-only look, like the Events and Hero forms (the required
          // marker is painted by the Edit view — see ./MissionPage/EditView.tsx).
          label: false,
          admin: {
            placeholder: "Title...",
            description:
              'The page heading (e.g. "Mission") and breadcrumb label.',
          },
        },
        {
          name: "titleAlignment",
          type: "select",
          label: false,
          defaultValue: "center",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
          admin: {
            custom: {
              defaultAlignment: "center",
            },
            components: {
              Field: {
                path: "./src/payload/collections/CustomPages/TitleAlignmentField.tsx",
              },
            },
          },
        },
      ],
    },
    {
      // Keep the original text column for existing content and migration
      // fallback. Editors use the formatted Lexical field below.
      name: "body",
      type: "textarea",
      label: false,
      admin: {
        hidden: true,
      },
    },
    {
      name: "bodyContent",
      type: "richText",
      label: false,
      admin: {
        hidden: true,
      },
    },
    contentSurfaceField(),
    contentBlocksField({
      description:
        "Add headings, paragraphs, photos, videos, and divider graphics in the order they should appear on the Mission page.",
      richTextClassName: "gh-mission-body-input",
    }),
  ],
};
