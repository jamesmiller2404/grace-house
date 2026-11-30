"use client";

import { useState } from "react";
import type { NewsAndSupportItem } from "@/payload/queries";

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Expandable Letter of Support row styled identically to Common Questions
 * (.faq-item / .faq-answer). Lists full author, their title, and date on the
 * summary line, and lazy-loads the PDF viewer (without the pages sidebar) once
 * opened.
 */
export default function SupportLetterItem({
  item,
}: {
  item: NewsAndSupportItem;
}) {
  const [hasOpened, setHasOpened] = useState(false);

  if (!item.fileUrl) return null;

  const formattedDate = formatDisplayDate(item.date);
  const sizeLabel = formatFileSize(item.fileSize);
  const authorLabel = item.authorTitle
    ? `${item.source} — ${item.authorTitle}`
    : item.source;
  const summaryLine = `${authorLabel} · ${formattedDate}`;

  return (
    <details
      className="faq-item"
      onToggle={(event) => {
        if (event.currentTarget.open && !hasOpened) {
          setHasOpened(true);
        }
      }}
    >
      <summary>
        <span>{summaryLine}</span>
      </summary>
      <div className="faq-answer mb-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          {item.summary ? (
            <p className="text-ink/85 text-base leading-relaxed italic">
              “{item.summary}”
            </p>
          ) : (
            <span className="text-ink/60 text-xs font-semibold tracking-wide uppercase">
              {sizeLabel ? `PDF · ${sizeLabel}` : "PDF"}
            </span>
          )}

          <a
            href={item.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open letter from ${authorLabel} in a new tab (PDF)`}
            className="bg-terra hover:bg-terra/90 focus-visible:outline-terra inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span>Open PDF</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {hasOpened && (
          <iframe
            src={`${item.fileUrl}#navpanes=0&view=FitH`}
            title={`Letter of support from ${authorLabel}`}
            className="border-ink/15 bg-cream/40 h-[75vh] min-h-[520px] w-full rounded-md border"
          />
        )}
      </div>
    </details>
  );
}
