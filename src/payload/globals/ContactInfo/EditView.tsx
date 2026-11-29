"use client";

import { DefaultEditView } from "@payloadcms/ui";
import React from "react";

/**
 * Custom admin Edit view for the Contact Info global — a thin wrapper around
 * Payload's DefaultEditView that restyles the page with the same palette the
 * other admin panels use (photoshop_assets/adminPanelMockup1.png and
 * adminPanelMockup1_homePageLayout.png):
 *
 *  - page background #111115
 *  - each contact row of the "Phone Numbers" / "Emails" / "Addresses" lists is
 *    a rounded #2d2d33 card with a #414141 header strip (the drag handle, the
 *    "1. Office — (916) 470-0408" name and the row's "..." / collapse
 *    controls), exactly like a row of the Home Page Layout panel
 *  - the Label / Phone Number / Email Address / Address boxes are filled
 *    #101012
 *
 * Those are the DARK scheme, taken from the Home Page Layout global
 * (src/payload/globals/HomeLayout/EditView.tsx) and the collection
 * create/edit pages (e.g. src/payload/collections/GetHelpNow/EditView.tsx),
 * so this page matches the rest of the panel. When the admin theme is Light
 * (Payload's Light / Dark / Auto selector in Account -> Settings) the same
 * elements are repainted from the light palette below.
 *
 * Contact Info is a page of lists, so it takes the Home Page Layout treatment
 * (rows as cards on the page background) rather than the rounded form frame
 * the field-based pages use. Field arrangement (the three lists, their row
 * labels and helper text) lives in `src/payload/globals/ContactInfo.ts`; this
 * component only provides the paint. Payload's drag-to-reorder, Move Up /
 * Move Down and save flow are untouched.
 */

/**
 * Scoped under `.gh-contact-info-edit` so it never leaks into the rest of the
 * admin panel. !important is needed on the input rules to beat the inline
 * styles Payload applies to its text inputs.
 */
const css = `
/* The Contact Info palette — derives both Dark and Light themes from
   the shared semantic tokens in src/app/(payload)/custom.css. */
.gh-contact-info-edit {
  --gh-ci-bg: var(--theme-bg, #141118);
  --gh-ci-card: var(--gh-surface-card, #1d1825);
  --gh-ci-card-header: var(--gh-aubergine-soft, #261e32);
  --gh-ci-field: var(--gh-surface-input, #100d14);
  --gh-ci-field-text: var(--gh-text-primary, #f6f3eb);
  --gh-ci-text: var(--gh-text-primary, #f6f3eb);
  --gh-ci-hover: var(--gh-aubergine, #32243f);
  --gh-ci-help: var(--gh-text-muted, #b8afc4);
  background: var(--gh-ci-bg);
  min-height: 100%;
  padding-bottom: 40px;
}
/* The list titles ("Phone Numbers", "Emails", "Addresses") — kept, since they
   are what tells the three lists apart on this page. */
.gh-contact-info-edit .array-field__title {
  color: var(--gh-ci-text);
}
/* Each contact row is a rounded card. The array row IS the Collapsible, so
   .array-field__row and .collapsible land on the same element. */
.gh-contact-info-edit .array-field__draggable-rows {
  gap: 24px;
}
.gh-contact-info-edit .array-field__row.collapsible {
  background: var(--gh-ci-card);
  border: 1px solid var(--gh-border-subtle, #312a3d);
  box-shadow: var(--gh-shadow-card, 0 4px 16px rgba(6, 4, 10, 0.25));
  border-radius: 14px;
}
/* Header strip (drag handle, the "1. Office — (916) 470-0408" label, the
   row's "..." menu and the collapse chevron). */
.gh-contact-info-edit .array-field__row .collapsible__toggle-wrap {
  background: var(--gh-ci-card-header);
  border-bottom: 1px solid var(--gh-border-subtle, #312a3d);
  border-top-left-radius: 13px;
  border-top-right-radius: 13px;
}
.gh-contact-info-edit .array-field__row .collapsible__toggle-wrap:not(.toggle-disabled):hover {
  background: var(--gh-ci-hover);
}
/* A collapsed row shows only its header, so that needs the bottom corners too. */
.gh-contact-info-edit .array-field__row.collapsible--collapsed .collapsible__toggle-wrap {
  border-bottom: none;
  border-bottom-left-radius: 13px;
  border-bottom-right-radius: 13px;
}
/* Row body (the Label box and the phone number / email / address box). The
   content sits inside an AnimateHeight wrapper, so it is a descendant rather
   than a direct child of the row. */
.gh-contact-info-edit .array-field__row .collapsible__content {
  background: var(--gh-ci-card);
  border-bottom-left-radius: 13px;
  border-bottom-right-radius: 13px;
}
.gh-contact-info-edit .array-field__row .row-label,
.gh-contact-info-edit .field-label {
  color: var(--gh-ci-text);
}
/* The Label / value boxes. Checkboxes and radios keep Payload's own styling,
   like the checkbox fields on the other panels. */
.gh-contact-info-edit input:not([type="checkbox"]):not([type="radio"]),
.gh-contact-info-edit textarea {
  background: var(--gh-ci-field) !important;
  border: 1px solid var(--gh-border-subtle, #312a3d) !important;
  border-radius: 8px !important;
  color: var(--gh-ci-field-text);
}
.gh-contact-info-edit input:not([type="checkbox"]):not([type="radio"]):focus,
.gh-contact-info-edit textarea:focus {
  border-color: var(--gh-accent, #c9a45c) !important;
  box-shadow: 0 0 0 1px var(--gh-accent, #c9a45c) !important;
  outline: none !important;
}
.gh-contact-info-edit input::placeholder,
.gh-contact-info-edit textarea::placeholder {
  color: var(--gh-ci-field-text);
  opacity: 0.33;
}
/* "Add Phone Number" / "Add Email" / "Add Address" buttons below each list. */
.gh-contact-info-edit .array-field__add-row.btn {
  --btn-color: var(--gh-accent-text, var(--gh-accent, #c9a45c));
  border-color: var(--gh-border-subtle, #312a3d);
}
.gh-contact-info-edit .array-field__add-row.btn:hover {
  border-color: var(--gh-accent, #c9a45c);
}
/* Field helper text ("What this number is for — e.g. ..."). */
.gh-contact-info-edit .field-description {
  color: var(--gh-ci-help);
}
`;

type EditViewProps = Parameters<typeof DefaultEditView>[0];

function ContactInfoEditView(props: EditViewProps) {
  return (
    <div className="gh-contact-info-edit">
      <style>{css}</style>
      <DefaultEditView {...props} />
    </div>
  );
}

export default ContactInfoEditView;
