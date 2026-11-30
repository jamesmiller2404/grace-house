"use client";

import { useState } from "react";
import { SortArrows, type SortState } from "@/components/ViewControls";
import SupportLetterItem from "@/components/SupportLetterItem";
import type { NewsAndSupportItem } from "@/payload/queries";

type LetterSortKey = "date" | "author" | "authorTitle";

/** Initial order: newest date first. */
const INITIAL_SORT: SortState<LetterSortKey> = {
  key: "date",
  ascending: false,
};

const SORT_OPTIONS: Array<{
  key: LetterSortKey;
  label: string;
  defaultAscending: boolean;
}> = [
  { key: "date", label: "Date", defaultAscending: false },
  { key: "author", label: "Author", defaultAscending: true },
  { key: "authorTitle", label: "Author Title", defaultAscending: true },
];

/**
 * Sortable list of expandable Support Letters on /news-and-support.
 * Reuses the site's SortArrows control (same as Lives Changed) to sort by
 * Date, Author, or Author Title in ascending or descending order.
 */
export default function SupportLettersList({
  items,
}: {
  items: NewsAndSupportItem[];
}) {
  const [sort, setSort] = useState<SortState<LetterSortKey>>(INITIAL_SORT);

  function toggleSort(key: LetterSortKey, defaultAscending: boolean) {
    setSort((prev) =>
      prev.key === key
        ? { key, ascending: !prev.ascending }
        : { key, ascending: defaultAscending },
    );
  }

  const sorted = [...items].sort((a, b) => {
    if (sort.key === "authorTitle") {
      const aTitle = a.authorTitle?.trim() || "";
      const bTitle = b.authorTitle?.trim() || "";
      // Keep items without an author title at the bottom regardless of direction.
      if (!aTitle && !bTitle) {
        return a.source.localeCompare(b.source, undefined, {
          sensitivity: "base",
        });
      }
      if (!aTitle) return 1;
      if (!bTitle) return -1;
      const cmp =
        aTitle.localeCompare(bTitle, undefined, { sensitivity: "base" }) ||
        a.source.localeCompare(b.source, undefined, { sensitivity: "base" });
      return sort.ascending ? cmp : -cmp;
    }

    let cmp = 0;
    if (sort.key === "author") {
      cmp =
        a.source.localeCompare(b.source, undefined, { sensitivity: "base" }) ||
        b.date.localeCompare(a.date);
    } else {
      cmp =
        a.date.localeCompare(b.date) ||
        a.source.localeCompare(b.source, undefined, { sensitivity: "base" });
    }
    return sort.ascending ? cmp : -cmp;
  });

  return (
    <div className="mt-4">
      <div
        role="group"
        aria-label="Sort letters of support"
        className="border-ink/20 mb-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-b pb-3"
      >
        <span className="text-ink/65 text-xs font-bold tracking-wider uppercase">
          Sort by
        </span>
        {SORT_OPTIONS.map((opt) => {
          const active = sort.key === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggleSort(opt.key, opt.defaultAscending)}
              aria-pressed={active}
              className={`focus-visible:outline-terra inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
                active ? "text-terra" : "text-ink hover:text-terra"
              }`}
            >
              <span>{opt.label}</span>
              <SortArrows
                label={opt.label}
                active={active}
                ascending={sort.ascending}
              />
            </button>
          );
        })}
      </div>

      <div>
        {sorted.map((item) => (
          <SupportLetterItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
