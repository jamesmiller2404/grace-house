"use client";

import { DefaultEditView } from "@payloadcms/ui";
import React from "react";

/**
 * Custom admin Edit view for the Media collection — a thin wrapper around
 * Payload's DefaultEditView that restyles the page to match the Create New
 * Event admin panel mockup:
 *
 *  - page background #111115
 *  - a rounded #2d2d33 "frame" panel around the form fields (the document
 *    header — breadcrumb, Save button — stays on the page background above
 *    the frame, exactly like the mockup)
 *  - text field boxes filled #101012 with #f0f0f3 text/placeholders
 *
 * Those are the DARK scheme. When the admin theme is Light (Payload's
 * Light / Dark / Auto selector in Account -> Settings) the same elements are
 * repainted from the light palette defined in the stylesheet below.
 *
 * All field arrangement lives in `src/payload/collections/Media.ts`; this
 * component only provides the paint. Payload's save/validate/versioning flow
 * is untouched.
 */

/**
 * Scoped under `.gh-media-edit` so it never leaks into the rest of the admin
 * panel.
 */
const css = `
/* The Media form palette — derives both Dark and Light themes from
   the shared semantic tokens in src/app/(payload)/custom.css. */
.gh-media-edit {
  --gh-ev-bg: var(--theme-bg, #141118);
  --gh-ev-frame: var(--gh-surface-card, #1d1825);
  --gh-ev-field: var(--gh-surface-input, #100d14);
  --gh-ev-field-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-help: var(--gh-text-muted, #b8afc4);
  background: var(--gh-ev-bg);
  min-height: 100%;
  padding-bottom: 40px;
}

/* The rounded frame that holds every form field. The document meta
   (breadcrumb, Save) renders above this wrapper, so it stays on the page
   background like the mockup. */
.gh-media-edit .collection-edit__main-wrapper {
  background: var(--gh-ev-frame);
  border: 1px solid var(--gh-border-subtle, #312a3d);
  box-shadow: var(--gh-shadow-frame, 0 8px 30px rgba(6, 4, 10, 0.4));
  border-radius: 16px;
  margin-top: 12px;
  padding: 28px;
}

.gh-media-edit .field-label {
  color: var(--gh-ev-text);
}

/* Field helper text */
.gh-media-edit .field-description {
  color: var(--gh-ev-help);
}
`;

type EditViewProps = Parameters<typeof DefaultEditView>[0];

function MediaEditView(props: EditViewProps) {
  return (
    <div className="gh-media-edit">
      <style>{css}</style>
      <DefaultEditView {...props} />
    </div>
  );
}

export default MediaEditView;
