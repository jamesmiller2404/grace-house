"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { formatAdminURL } from "payload/shared";
import { useConfig } from "@payloadcms/ui";
import type { BeforeListClientProps } from "payload";

type MediaTag = {
  id: number | string;
  name: string;
};

const MediaTagFilters: React.FC<BeforeListClientProps> = () => {
  const { config } = useConfig();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [tags, setTags] = useState<MediaTag[]>([]);
  const isMediaCollection = pathname.endsWith("/collections/media");
  const selectedTagID = searchParams.get("where[tags][in]");
  const selectedMimeFilter = searchParams.get("where[mimeType][like]") || "";
  const isImagesOnly = selectedMimeFilter === "image/";
  const isVideosOnly = selectedMimeFilter === "video/";
  const isAll = !selectedTagID && !isImagesOnly && !isVideosOnly;

  const mediaListURL = formatAdminURL({
    adminRoute: config.routes.admin,
    serverURL: config.serverURL,
    path: "/collections/media",
  });

  useEffect(() => {
    if (!isMediaCollection) return;

    const controller = new AbortController();

    const loadTags = async () => {
      try {
        const response = await fetch("/api/media-tags?limit=100&sort=name&depth=0", {
          credentials: "include",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error("Could not load Media tags.");
        }

        const data = (await response.json()) as { docs?: MediaTag[] };
        setTags(Array.isArray(data.docs) ? data.docs : []);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          console.error("Could not load Media tags.", error);
          setTags([]);
        }
      }
    };

    void loadTags();
    return () => controller.abort();
  }, [isMediaCollection]);

  if (!isMediaCollection) return null;

  return (
    <nav className="gh-media-tag-filters" aria-label="Filter Media by type and tag">
      <span className="gh-media-tag-filters__label">Filter</span>
      <a
        className={isAll ? "gh-media-tag-filters__link is-active" : "gh-media-tag-filters__link"}
        href={mediaListURL}
        aria-current={isAll ? "page" : undefined}
      >
        All Media
      </a>
      <a
        className={isImagesOnly ? "gh-media-tag-filters__link is-active" : "gh-media-tag-filters__link"}
        href={`${mediaListURL}?where[mimeType][like]=image%2F`}
        aria-current={isImagesOnly ? "page" : undefined}
      >
        Images
      </a>
      <a
        className={isVideosOnly ? "gh-media-tag-filters__link is-active" : "gh-media-tag-filters__link"}
        href={`${mediaListURL}?where[mimeType][like]=video%2F`}
        aria-current={isVideosOnly ? "page" : undefined}
      >
        Videos
      </a>
      {tags.map((tag) => {
        const isActive = selectedTagID === String(tag.id);
        return (
          <a
            className={isActive ? "gh-media-tag-filters__link is-active" : "gh-media-tag-filters__link"}
            href={`${mediaListURL}?where[tags][in]=${encodeURIComponent(String(tag.id))}`}
            key={String(tag.id)}
            aria-current={isActive ? "page" : undefined}
          >
            {tag.name}
          </a>
        );
      })}
      <style>{`
        /*
         * Keep Payload's native controls mounted in their original React tree,
         * but position their action row over the right side of the tag strip.
         * This preserves the built-in Columns and Filters dropdown behavior.
         */
        .list-controls {
          position: relative;
        }
        /*
         * Remove the complete Search by Alt section: its search icon, label/input,
         * and wrapper layout. Keep only Payload's native Columns/Filters actions.
         */
        .list-controls .search-bar {
          display: contents;
        }
        .list-controls .search-bar > :not(.search-bar__actions) {
          display: none !important;
        }
        .list-controls .search-bar__actions {
          position: absolute;
          top: calc(100% + 24px);
          right: 14px;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }
        .gh-media-tag-filters {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin: 0 0 18px;
          padding: 12px 170px 12px 14px;
          border: 1px solid var(--theme-elevation-150);
          border-radius: 8px;
          background: var(--theme-elevation-50);
        }
        .gh-media-tag-filters__label {
          margin-right: 4px;
          color: var(--theme-elevation-600);
          font-size: 12px;
          font-weight: 600;
        }
        .gh-media-tag-filters__link {
          display: inline-flex;
          align-items: center;
          min-height: 30px;
          padding: 4px 10px;
          border: 1px solid var(--theme-elevation-200);
          border-radius: 5px;
          color: var(--theme-text);
          font-size: 12px;
          line-height: 1.3;
          text-decoration: none;
        }
        .gh-media-tag-filters__link:hover {
          border-color: var(--theme-elevation-500);
          background: var(--theme-elevation-100);
        }
        .gh-media-tag-filters__link.is-active {
          border-color: var(--gh-accent, #c9a45c);
          background: var(--gh-accent-soft, rgba(201, 164, 92, 0.16));
          color: var(--theme-elevation-1000);
          font-weight: 600;
        }
        @media (max-width: 767px) {
          .list-controls .search-bar__actions {
            top: calc(100% + 24px);
            right: 8px;
            gap: 6px;
          }
          .list-controls .search-bar__actions > .pill {
            flex: 0 0 auto !important;
            width: auto !important;
            min-width: max-content !important;
            white-space: nowrap !important;
            padding-left: 10px !important;
            padding-right: 10px !important;
          }
          .gh-media-tag-filters {
            align-items: flex-start;
            padding-right: 150px;
          }
          .gh-media-tag-filters__label {
            flex-basis: 100%;
          }

          /*
           * Override Payload's mobile rule hiding the native selection cell.
           * Preserve the card layout and keep the checkbox control compact.
           */
          .collection-list .table tbody tr td.cell-_select:first-child:has(input[type="checkbox"]) {
            display: table-cell !important;
            position: relative !important;
            width: 36px !important;
            min-width: 36px !important;
            max-width: 36px !important;
            padding: 10px 6px !important;
            vertical-align: middle !important;
            background: transparent !important;
            opacity: 1 !important;
            visibility: visible !important;
          }

          .collection-list .table td.cell-_select .checkbox-input {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            visibility: visible !important;
            opacity: 1 !important;
          }

          /* Keep a comfortable hit target while making the visible box subtle. */
          .collection-list .table td.cell-_select .checkbox-input__input {
            position: relative !important;
            box-sizing: border-box !important;
            width: 26px !important;
            height: 26px !important;
            min-width: 26px !important;
            min-height: 26px !important;
            border: 0 !important;
            border-radius: 0 !important;
            background: transparent !important;
          }

          .collection-list .table td.cell-_select .checkbox-input__input input[type="checkbox"] {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            opacity: 0 !important;
          }

          .collection-list .table td.cell-_select .checkbox-input__icon {
            position: absolute !important;
            top: 50% !important;
            left: 50% !important;
            width: 16px !important;
            height: 16px !important;
            min-width: 16px !important;
            min-height: 16px !important;
            transform: translate(-50%, -50%) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border: 1px solid var(--theme-elevation-500) !important;
            border-radius: 2px !important;
            background: var(--theme-elevation-100) !important;
            opacity: 0.75 !important;
          }

          .collection-list .table td.cell-_select .checkbox-input__icon svg {
            width: 12px !important;
            height: 12px !important;
            opacity: 0.8 !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default MediaTagFilters;
