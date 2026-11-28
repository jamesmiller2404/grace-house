import { revalidatePath } from "next/cache";
import type { GlobalConfig } from "payload";

function safeRevalidate() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/news-and-support");
  } catch {
    // Ignore when invoked outside a Next.js request context (e.g. CLI/migrations).
  }
}

/**
 * Visibility settings for the /news-and-support page.
 * Managed directly from the toggle bar at the top of the News & Support list
 * view in the admin panel (`NewsAndSupportVisibilityPanel.tsx`), so this global
 * is hidden from the sidebar.
 */
export const NewsAndSupportSettings: GlobalConfig = {
  slug: "news-and-support-settings",
  label: "News & Support Settings",
  access: {
    read: () => true,
    update: ({ req }) =>
      req.user?.role === "admin" || req.user?.role === "editor",
  },
  hooks: {
    afterChange: [
      async ({ doc }) => {
        safeRevalidate();
        return doc;
      },
    ],
  },
  admin: {
    hidden: true,
  },
  fields: [
    {
      name: "pageEnabled",
      type: "checkbox",
      label: "Show News & Support page",
      defaultValue: true,
    },
    {
      name: "showNews",
      type: "checkbox",
      label: "Show In the News section",
      defaultValue: true,
    },
    {
      name: "showSupport",
      type: "checkbox",
      label: "Show Letters of Support section",
      defaultValue: true,
    },
  ],
};
