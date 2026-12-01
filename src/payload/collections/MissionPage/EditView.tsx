"use client";

import { DefaultEditView } from "@payloadcms/ui";
import React from "react";

/**
 * Custom admin Edit view for the Mission Page collection — a thin wrapper
 * around Payload's DefaultEditView that restyles the page to match the Events
 * and Hero create/edit pages (photoshop_assets/adminPanelMockup1.png):
 *
 *  - page background #111115
 *  - a rounded #2d2d33 "frame" panel around the form fields (the document
 *    header — breadcrumb, Last Modified / Created times, Save button — stays
 *    on the page background above the frame, exactly like the mockup)
 *  - text field boxes and textareas filled #101012 with #f0f0f3
 *    text/placeholders
 *
 * Those are the DARK scheme. When the admin theme is Light (Payload's
 * Light / Dark / Auto selector in Account -> Settings) the same elements are
 * repainted from the light palette defined in the stylesheet below.
 *
 * This mirrors src/payload/collections/Events/EditView.tsx and
 * src/payload/collections/Intro/EditView.tsx, minus the pieces that only
 * exist on those forms (the Status dropdown, the image-position preview, the
 * Date / Time fields and the color dropdowns). Field arrangement (which
 * fields hide their labels, placeholder text) lives in
 * `src/payload/collections/MissionPage.ts`; this component only provides the
 * paint. Payload's save/validate/versioning flow is untouched.
 */

/**
 * Scoped under `.gh-mission-edit` so it never leaks into the rest of the admin
 * panel. !important is needed on the input rules to beat the inline styles
 * Payload applies to its text inputs.
 */
const css = `
/* The Mission Page form palette — derives both Dark and Light themes from
   the shared semantic tokens in src/app/(payload)/custom.css. */
.gh-mission-edit {
  --gh-mission-bg: var(--theme-bg, #141118);
  --gh-mission-frame: var(--gh-surface-card, #1d1825);
  --gh-mission-field: var(--gh-surface-input, #100d14);
  --gh-mission-field-text: var(--gh-text-primary, #f6f3eb);
  --gh-mission-text: var(--gh-text-primary, #f6f3eb);
  --gh-mission-help: var(--gh-text-muted, #b8afc4);
  background: var(--gh-mission-bg);
  min-height: 100%;
  padding-bottom: 40px;
}
/* The rounded frame that holds every form field. The document meta
   (breadcrumb, Last Modified / Created, Save) renders above this wrapper,
   so it stays on the page background like the mockup. */
.gh-mission-edit .collection-edit__main-wrapper {
  background: var(--gh-mission-frame);
  border: 1px solid var(--gh-border-subtle, #312a3d);
  box-shadow: var(--gh-shadow-frame, 0 8px 30px rgba(6, 4, 10, 0.4));
  border-radius: 16px;
  margin-top: 12px;
  padding: 28px;
}
.gh-mission-edit .field-label {
  color: var(--gh-mission-text);
}
/* Required-field markers (Title, Body). These two keep the mockup's
   placeholder-only look (label: false in MissionPage.ts), so Payload's
   labeled-field asterisk never renders for them. Paint the same marker here:
   a red * at the top-right corner of each box, using Payload's own
   required-star color. The text input carries the id on the input itself
   (input#field-title); the textarea sits inside a .textarea-outer wrapper
   (textarea#field-body). The > .field-type__wrap child hop keeps the selector
   from also matching the outer field wrappers. */
.gh-mission-edit .field-type:has(> .field-type__wrap > input#field-title),
.gh-mission-edit .field-type:has(> .field-type__wrap > .textarea-outer > textarea#field-body) {
  position: relative;
}
.gh-mission-edit .field-type:has(> .field-type__wrap > input#field-title)::after,
.gh-mission-edit .field-type:has(> .field-type__wrap > .textarea-outer > textarea#field-body)::after {
  color: var(--theme-error-500);
  content: "*";
  font-size: calc(var(--base-body-size, 13) * 1px);
  font-weight: 700;
  line-height: 1;
  position: absolute;
  right: 6px;
  top: -6px;
}
/* Text boxes and textareas */
.gh-mission-edit input:not([type="checkbox"]):not([type="radio"]),
.gh-mission-edit textarea {
  background: var(--gh-mission-field) !important;
  border: 1px solid var(--gh-border-subtle, #312a3d) !important;
  border-radius: 8px !important;
  color: var(--gh-mission-field-text);
}
.gh-mission-edit input::placeholder,
.gh-mission-edit textarea::placeholder {
  color: var(--gh-mission-field-text);
  opacity: 0.33;
}
/* Keep Title and Heading Alignment icons on the same row except on very small screens */
.gh-mission-edit .gh-cp-title-row > .render-fields {
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto !important;
  align-items: start !important;
  gap: 12px !important;
  width: 100% !important;
}
.gh-mission-edit .gh-cp-title-row > .render-fields > * {
  width: 100% !important;
  min-width: 0 !important;
  max-width: none !important;
  margin-bottom: 0 !important;
}
@media (max-width: 420px) {
  .gh-mission-edit .gh-cp-title-row > .render-fields {
    grid-template-columns: 1fr !important;
  }
}
/* Field helper text */
.gh-mission-edit .field-description {
  color: var(--gh-mission-help);
}
`;

type EditViewProps = Parameters<typeof DefaultEditView>[0];

function MissionPageEditView(props: EditViewProps) {
  return (
    <div className="gh-mission-edit">
      <style>{css}</style>
      <DefaultEditView {...props} />
    </div>
  );
}

export default MissionPageEditView;