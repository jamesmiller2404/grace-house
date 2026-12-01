import type { ContentBlock } from "@/lib/contentBlocks";
import type { ContentSurfaceConfig } from "@/lib/contentSurface";

/**
 * Custom (spare) pages — the types shared by the site's reader for the
 * `custom-pages` collection (src/payload/queries.ts) and the page renderer
 * (src/app/(frontend)/pages/[slug]/page.tsx).
 */

/** One block of a custom page body — alias of the canonical ContentBlock. */
export type CustomPageBlock = ContentBlock;

/** One custom page as the front end renders it. */
export type CustomPageContent = {
  /** The page name — the heading on the page and the nav link label. */
  title: string;
  /** The URL slug (/pages/<slug>), derived from the title. */
  slug: string;
  /** Number of content columns on desktop ("1", "2", or "3"). */
  columns?: "1" | "2" | "3";
  /** Alignment of the page heading ("left", "center", or "right"). */
  titleAlignment?: "left" | "center" | "right";
  /** Optional elevated background card around the page content. */
  contentSurface?: ContentSurfaceConfig;
  blocks: ContentBlock[];
};

/** One "More" dropdown entry for an enabled custom page. */
export type CustomNavLink = { label: string; href: string };

/** "Our History!" → "our-history" (the URL slug) — same rule as events. */
export function customPageSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
