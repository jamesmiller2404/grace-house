import type { CollectionConfig } from "payload";
import { contentBlocksField } from "@/payload/fields/ContentBlocks";
import { contentSurfaceField } from "@/payload/fields/ContentSurface";

/**
 * Custom pages an editor can create and manage without a fixed page limit.
 * The initial "Spare Page 1/2/3" documents are seeded for convenience, but
 * editors can create additional pages from the collection list.
 *
 * Each page starts disabled and invisible:
 *
 *  - The page's URL (/pages/<page-name>) renders 404 while the "Show in
 *    header menu" checkbox is off.
 *  - Once the checkbox is ticked and the page is named, the name appears as
 *    a link in the header's "More" dropdown (desktop + mobile) and the page
 *    goes live.
 *
 * The page name doubles as the URL slug (the same trick Events and Stories
 * use — the slug is derived from the title, never stored), so renaming a
 * page moves its URL. Blocks mirror the Donate page's text-block pattern:
 * an ordered array where each block is a Paragraph, a Heading or a Photo,
 * and Paragraphs/Headings may carry one optional link after their text.
 */
export const CustomPages: CollectionConfig = {
  slug: "custom-pages",
  labels: {
    singular: "Custom Page",
    plural: "Custom Pages",
  },
  // Public site content — allow anonymous reads of the REST API.
  // (The site itself reads through the Local API, which bypasses
  // access control; this opens the public /api/custom-pages endpoint.)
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
    defaultColumns: ["title", "menuLocation", "updatedAt"],
    description:
      'Spare pages you can use for anything. Tick "Show in header menu", name the page and add heading/paragraph/photo blocks — the page goes live at /pages/<page-name> and its name appears in the header\'s "More" dropdown.',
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
              path: "./src/payload/collections/CustomPages/EditView.tsx",
            },
          },
        },
      },
      // "Cancel" and "Done" buttons next to Save on the create/edit pages —
      // they render in the document controls bar (before the Save button, in
      // array order) so the bar reads "Cancel | Done | Save", exactly like
      // the Events and Hero pages. Cancel returns to the admin dashboard;
      // Done returns to the Custom Pages list.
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
      name: "customPagePreview",
      type: "ui",
      admin: {
        components: {
          Field: {
            path: "./src/payload/collections/CustomPages/PreviewField.tsx",
          },
        },
      },
    },
    {
      name: "menuLocation",
      type: "select",
      label: "Header Menu Placement",
      defaultValue: "none",
      options: [
        { label: "Direct link only (not in header menu)", value: "none" },
        { label: "Life at Grace House dropdown", value: "life" },
        { label: "More dropdown", value: "more" },
      ],
      admin: {
        description:
          'Choose where this page appears in the header menu, or keep it as a direct-link-only page using the Direct Link below.',
      },
    },
    {
      // Legacy boolean kept hidden in sync with menuLocation for backwards compatibility.
      name: "enabled",
      type: "checkbox",
      defaultValue: false,
      label: "Show in header menu",
      admin: {
        hidden: true,
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const loc = (siblingData as { menuLocation?: string } | undefined)?.menuLocation;
            if (loc === "life" || loc === "more") return true;
            if (loc === "none") return false;
            return undefined;
          },
        ],
      },
    },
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
          // marker is painted by the Edit view — see ./CustomPages/EditView.tsx).
          label: false,
          admin: {
            placeholder: "Page name...",
            description:
              'The page name — it becomes the heading on the page, the link label in the "More" dropdown and the URL (/pages/<page-name>). Renaming the page moves its URL.',
          },
        },
        {
          name: "titleAlignment",
          type: "select",
          label: false,
          defaultValue: "left",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
          admin: {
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
      name: "columns",
      type: "select",
      label: "Page Layout Columns",
      defaultValue: "1",
      options: [
        { label: "1 Column (Default)", value: "1" },
        { label: "2 Columns", value: "2" },
        { label: "3 Columns", value: "3" },
      ],
      admin: {
        components: {
          Field: {
            path: "./src/payload/collections/CustomPages/ColumnsField.tsx",
          },
        },
      },
    },
    {
      name: "directLink",
      type: "ui",
      admin: {
        components: {
          Field: {
            path: "./src/payload/collections/CustomPages/DirectLinkField.tsx",
          },
        },
      },
    },
    contentSurfaceField(),
    contentBlocksField({
      description:
        "Add headings, paragraphs, photos, videos, and divider graphics in the order they should appear on this page.",
      richTextClassName: "gh-custom-page-paragraph-input",
    }),
  ],
};
