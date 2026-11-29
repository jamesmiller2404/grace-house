"use client";

import { DefaultEditView } from "@payloadcms/ui";
import React from "react";

/**
 * Custom admin Edit view for the Users collection — a thin wrapper around
 * Payload's DefaultEditView that restyles the page to match the Create New
 * Event admin panel mockup:
 *
 *  - page background #111115
 *  - a rounded #2d2d33 "frame" panel around the form fields (the document
 *    header — breadcrumb, Save button — stays on the page background above
 *    the frame, exactly like the mockup)
 *  - text field boxes filled #101012 with #f0f0f3 text/placeholders
 *  - select dropdowns (Role) filled #101012 with a #222222 options menu
 *
 * Those are the DARK scheme. When the admin theme is Light (Payload's
 * Light / Dark / Auto selector in Account -> Settings) the same elements are
 * repainted from the light palette defined in the stylesheet below.
 *
 * All field arrangement (which fields share a row, placeholder text, hidden
 * labels) lives in `src/payload/collections/Users.ts`; this component only
 * provides the paint. Payload's save/validate/versioning flow is untouched.
 */

/**
 * Scoped under `.gh-user-edit` so it never leaks into the rest of the admin
 * panel.
 */
const css = `
/* The Users form palette — derives both Dark and Light themes from
   the shared semantic tokens in src/app/(payload)/custom.css. */
.gh-user-edit {
  --gh-ev-bg: var(--theme-bg, #141118);
  --gh-ev-frame: var(--gh-surface-card, #1d1825);
  --gh-ev-field: var(--gh-surface-input, #100d14);
  --gh-ev-field-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-menu: var(--theme-elevation-100, #241f2d);
  --gh-ev-hover: var(--gh-aubergine, #32243f);
  --gh-ev-upload: var(--gh-aubergine-soft, #261e32);
  --gh-ev-help: var(--gh-text-muted, #b8afc4);
  background: var(--gh-ev-bg);
  min-height: 100%;
  padding-bottom: 40px;
}

/* The rounded frame that holds every form field. The document meta
   (breadcrumb, Save) renders above this wrapper, so it stays on the page
   background like the mockup. */
.gh-user-edit .collection-edit__main-wrapper {
  background: var(--gh-ev-frame);
  border: 1px solid var(--gh-border-subtle, #312a3d);
  box-shadow: var(--gh-shadow-frame, 0 8px 30px rgba(6, 4, 10, 0.4));
  border-radius: 16px;
  margin-top: 12px;
  padding: 28px;
}

.gh-user-edit .field-label {
  color: var(--gh-ev-text);
}

/* Select dropdown (Role) layout: label to the left, dropdown filling the
   remaining space. Unlayered styles beat Payload's @layer payload-default. */
.gh-user-edit .field-type.select {
  display: flex;
  flex-direction: row;
  align-items: center;
  column-gap: calc(var(--base, 16px) * 0.5);
}

.gh-user-edit .field-type.select > .field-label {
  margin-bottom: 0;
  flex-shrink: 0;
  white-space: nowrap;
}

.gh-user-edit .field-type.select > .field-type__wrap {
  flex: 1 1 auto;
  min-width: 0;
}

/* Field helper text */
.gh-user-edit .field-description {
  color: var(--gh-ev-help);
}
`;

type EditViewProps = Parameters<typeof DefaultEditView>[0];

function UsersEditView(props: EditViewProps) {
  return (
    <div className="gh-user-edit">
      <style>{css}</style>
      <DefaultEditView {...props} />
    </div>
  );
}

export default UsersEditView;
