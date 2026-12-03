"use client";

import { DefaultEditView } from "@payloadcms/ui";
import React from "react";

/**
 * Custom admin Edit view for the Events collection — a thin wrapper around
 * Payload's DefaultEditView that restyles the page to match
 * `photoshop_assets/adminPanelMockup1.png`:
 *
 *  - page background #111115
 *  - a rounded #2d2d33 "frame" panel around the form fields (the document
 *    header — breadcrumb, Last Modified / Created times, Save button — stays
 *    on the page background above the frame, exactly like the mockup)
 *  - text field boxes filled #101012 with #f0f0f3 text/placeholders
 *  - select dropdowns (Status) filled #101012 with a #222222 options menu
 *
 * Those are the DARK scheme. When the admin theme is Light (Payload's
 * Light / Dark / Auto selector in Account -> Settings) the same elements are
 * repainted from the light palette defined in the stylesheet below.
 *
 * All field arrangement (which fields share a row, placeholder text, hidden
 * labels) lives in `src/payload/collections/Events.ts`; this component only
 * provides the paint. Payload's save/validate/versioning flow is untouched.
 */

/**
 * Scoped under `.gh-event-edit` so it never leaks into the rest of the admin
 * panel. !important is needed on the input rules to beat the inline styles
 * used by the custom TimePicker/ImagePosition field components.
 */
const css = `
/* Live event preview modal — visually matches the Footer and Lives Changed previews. */
.gh-event-edit .gh-story-preview-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin: 0 0 20px;
}
.gh-event-edit .gh-story-preview-launch {
  border: 1px solid #0081ff;
  border-radius: 6px;
  background: #0081ff;
  color: var(--gh-accent-ink, #141118);
  padding: 9px 18px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 140ms ease;
}
.gh-event-edit .gh-story-preview-launch:hover { background: #0068d6; border-color: #0068d6; }
.gh-event-edit .gh-story-preview-hint { color: var(--gh-text-muted, #b8afc4); font-size: 1rem; line-height: 1.5; }
.gh-event-edit .gh-story-preview-backdrop {
  position: fixed; z-index: 100000; inset: 0; display: flex;
  align-items: center; justify-content: center; padding: 18px;
  background: var(--gh-backdrop, rgba(10, 8, 14, 0.85));
  backdrop-filter: blur(4px);
}
.gh-event-edit .gh-story-preview-dialog {
  display: flex; flex-direction: column; width: min(1500px, 100%);
  height: min(94vh, 1100px); min-height: 0; overflow: hidden;
  border: 1px solid var(--gh-border-strong, #4a405c); border-radius: 12px; background: var(--theme-elevation-50, #1c1823);
  box-shadow: var(--gh-shadow-modal, 0 18px 70px rgba(0, 0, 0, 0.65));
}
.gh-event-edit .gh-story-preview-toolbar {
  display: flex; flex: 0 0 auto; align-items: center; justify-content: space-between;
  gap: 12px; padding: 12px 16px; background: var(--theme-elevation-0, #141118); color: var(--gh-text-primary, #f6f3eb);
  border-bottom: 1px solid var(--gh-border-subtle, #312a3d);
}
.gh-event-edit .gh-story-preview-heading { display: flex; flex-direction: column; gap: 2px; }
.gh-event-edit .gh-story-preview-heading strong { font-size: 1rem; }
.gh-event-edit .gh-story-preview-heading span { color: var(--gh-text-muted, #b8afc4); font-size: 0.78rem; }
.gh-event-edit .gh-story-preview-actions { display: flex; align-items: center; gap: 12px; }
.gh-event-edit .gh-story-preview-device-switch {
  display: inline-flex; gap: 3px; padding: 3px; border: 1px solid var(--gh-border-subtle, #312a3d); border-radius: 7px;
  background: var(--theme-elevation-50, #1c1823);
}
.gh-event-edit .gh-story-preview-device-switch button,
.gh-event-edit .gh-story-preview-close {
  border: 1px solid transparent; border-radius: 5px; padding: 7px 11px;
  background: transparent; color: var(--gh-text-primary, #f6f3eb); font: inherit; font-size: 0.85rem; cursor: pointer;
  transition: all 140ms ease;
}
.gh-event-edit .gh-story-preview-device-switch button.is-active { background: var(--gh-accent, #c9a45c); color: var(--gh-accent-ink, #141118); font-weight: 700; }
.gh-event-edit .gh-story-preview-close { border-color: var(--gh-border-strong, #4a405c); background: var(--gh-aubergine-soft, #261e32); }
.gh-event-edit .gh-story-preview-close:hover { background: var(--gh-aubergine, #32243f); border-color: var(--gh-accent, #c9a45c); }
.gh-event-edit .gh-story-preview-stage {
  display: flex; flex: 1 1 auto; justify-content: center; min-height: 0;
  overflow: auto; padding: 14px; background: var(--gh-preview-stage, #221d2b);
}
.gh-event-edit .gh-story-preview-frame {
  display: block; flex: 0 0 auto; height: 100%; min-height: 500px; max-width: 100%;
  border: 0; border-radius: 5px; background: #e7d8c3;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.28);
}
.gh-event-edit .gh-story-preview-stage.is-mobile .gh-story-preview-frame { width: 390px; }
@media (max-width: 640px) {
  .gh-event-edit .gh-story-preview-backdrop { padding: 0; }
  .gh-event-edit .gh-story-preview-dialog { width: 100%; height: 100%; border: 0; border-radius: 0; }
  .gh-event-edit .gh-story-preview-toolbar { align-items: flex-start; flex-direction: column; }
  .gh-event-edit .gh-story-preview-actions { width: 100%; justify-content: space-between; }
  .gh-event-edit .gh-story-preview-stage { padding: 8px; }
  .gh-event-edit .gh-story-preview-frame { min-height: 420px; }
}

/* The Events form palette — derives both Dark and Light themes from
   the shared semantic tokens in src/app/(payload)/custom.css. */
.gh-event-edit {
  --gh-ev-bg: var(--theme-bg, #141118);
  --gh-ev-frame: var(--gh-surface-card, #1d1825);
  --gh-ev-field: var(--gh-surface-input, #100d14);
  --gh-ev-field-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-text: var(--gh-text-primary, #f6f3eb);
  --gh-ev-menu: var(--theme-elevation-100, #241f2d);
  --gh-ev-hover: var(--gh-aubergine, #32243f);
  --gh-ev-upload: var(--gh-aubergine-soft, #261e32);
  --gh-ev-help: var(--gh-text-muted, #b8afc4);
  --gh-ev-placeholder: var(--gh-placeholder-gradient, linear-gradient(126deg, #32243f, #141118));
  background: var(--gh-ev-bg);
  min-height: 100%;
  padding-bottom: 40px;
}
/* The rounded frame that holds every form field. The document meta
   (breadcrumb, Last Modified / Created, Save) renders above this wrapper,
   so it stays on the page background like the mockup. */
.gh-event-edit .collection-edit__main-wrapper {
  background: var(--gh-ev-frame);
  border: 1px solid var(--gh-border-subtle, #312a3d);
  box-shadow: var(--gh-shadow-frame, 0 8px 30px rgba(6, 4, 10, 0.4));
  border-radius: 16px;
  margin-top: 12px;
  padding: 28px;
}

/* Shift each top-level Event field container left by 30px without moving
   the surrounding frame or shifting nested fields a second time. This
   includes the Title/Status row and the standalone fields below it. */
.gh-event-edit .collection-edit__main-wrapper .field-type:not(.field-type .field-type) {
  position: relative;
  left: -30px;
}
.gh-event-edit .field-label {
  color: var(--gh-ev-text);
}
/* Primary event fields share a compact two-column layout. Labels stay
   left-aligned; every control starts at the same point and shares a common
   right edge. Status remains excluded and keeps its existing Title-row layout. */
.gh-event-edit .gh-event-primary-field {
  display: grid;
  grid-template-columns: 105px minmax(0, 620px);
  align-items: center;
  column-gap: 8px;
}
.gh-event-edit .gh-event-primary-field > .field-label {
  justify-self: start;
  margin: 0;
  white-space: nowrap;
  text-align: left;
}
.gh-event-edit .gh-event-primary-field > .field-type__wrap {
  width: 100%;
  min-width: 0;
  justify-self: stretch;
}
.gh-event-edit .gh-event-primary-field textarea,
.gh-event-edit .gh-event-primary-field input:not([type="checkbox"]):not([type="radio"]) {
  width: 100%;
}
@media (max-width: 700px) {
  .gh-event-edit .gh-event-primary-field {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 6px;
  }
  .gh-event-edit .gh-event-primary-field > .field-label {
    justify-self: start;
  }
  .gh-event-edit .gh-event-primary-field > .field-type__wrap {
    width: 100%;
  }
}
/* Text boxes and textareas */
.gh-event-edit input:not([type="checkbox"]):not([type="radio"]),
.gh-event-edit textarea {
  background: var(--gh-ev-field) !important;
  border: 1px solid var(--gh-border-subtle, #312a3d) !important;
  border-radius: 8px !important;
  color: var(--gh-ev-field-text);
}
.gh-event-edit input::placeholder,
.gh-event-edit textarea::placeholder {
  color: var(--gh-ev-field-text);
  opacity: 0.33;
}
/* Select dropdowns (Status) — react-select "rs__" classes */
.gh-event-edit .rs__control {
  background: var(--gh-ev-field);
  border-color: var(--gh-border-subtle, #312a3d);
  border-radius: 8px;
  color: var(--gh-ev-field-text);
}
.gh-event-edit .rs__single-value,
.gh-event-edit .rs__placeholder,
.gh-event-edit .rs__indicator {
  color: var(--gh-ev-field-text);
}
.gh-event-edit .rs__menu {
  background: var(--gh-ev-menu);
}
.gh-event-edit .rs__option {
  color: var(--gh-ev-text);
}
.gh-event-edit .rs__option--is-focused,
.gh-event-edit .rs__option--is-selected {
  background: var(--gh-ev-hover);
}
/* Keep the Title/Status row within the same 733px field width as the
   other Event controls. Give Status 45% of the row so its dropdown has
   enough room to display every option label without clipping. */
.gh-event-edit .field-type.row:has(#field-status) > .row__fields {
  display: grid;
  grid-template-columns: minmax(0, 55fr) minmax(0, 45fr);
  column-gap: 8px;
  width: min(100%, 733px);
}
.gh-event-edit .field-type.row:has(#field-status) > .row__fields > * {
  width: 100%;
  min-width: 0;
  margin: 0;
}
.gh-event-edit .field-type.select:not(.gh-block-option-field) {
  display: grid;
  grid-template-columns: 105px minmax(0, 1fr);
  align-items: center;
  column-gap: 8px;
  width: 100%;
  min-width: 0;
}
.gh-event-edit .field-type.select:not(.gh-block-option-field) > .field-label {
  justify-self: start;
  margin: 0;
  white-space: nowrap;
}
.gh-event-edit .field-type.select:not(.gh-block-option-field) > .field-type__wrap {
  width: 100%;
  min-width: 0;
}
.gh-event-edit .field-type.select:not(.gh-block-option-field) .rs__control {
  width: 100%;
}

/* Keep the entire Contact section — heading, both dropdowns and their
   explanatory text — on one shared left edge and within the same 733px
   width used by the other Event controls. The general select-control offset
   below is intentionally cancelled for these two Contact pickers. */
.gh-event-edit #field-contact {
  width: min(100%, 733px);
  max-width: 733px;
  min-width: 0;
  text-align: left;
}
.gh-event-edit #field-contact > .field-label {
  display: block;
  margin: 0 0 12px;
  text-align: left;
}
.gh-event-edit #field-contact__phoneChoice,
.gh-event-edit #field-contact__emailChoice {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin-left: 0;
  text-align: left;
}
.gh-event-edit #field-contact__phoneChoice > .field-type__wrap,
.gh-event-edit #field-contact__emailChoice > .field-type__wrap {
  position: static;
  left: auto;
  width: 100%;
  min-width: 0;
  margin-left: 0;
}
.gh-event-edit #field-contact__phoneChoice .rs__control,
.gh-event-edit #field-contact__emailChoice .rs__control {
  width: 100%;
}
.gh-event-edit #field-contact .field-description {
  margin-left: 0;
  text-align: left;
}

/* Move controls 50px left independently of their labels. The existing
   30px parent offset remains in place, so labels do not move again and all
   input right edges remain aligned. Include the custom TimePicker wrapper. */
.gh-event-edit .gh-event-primary-field > .field-type__wrap,
.gh-event-edit .field-type.select:not(.gh-block-option-field) > .field-type__wrap,
.gh-event-edit .gh-event-time-row .field-type.text > div:not(.field-description) {
  position: relative;
  left: -30px;
}
/* Upload field (event image): hide Payload's built-in "or drag and drop a
   file" hint — the mockup shows only the "Choose from existing" browse text. */
.gh-event-edit .upload__dragAndDropText {
  display: none !important;
}
/* Upload field card shown after an image is chosen or changed: hide the
   "Edit" button (it opens the Media document drawer to edit the image) —
   only the "Remove" (x) button stays. Payload's upload field offers no
   config switch for this, so the button is hidden with CSS. The rule is
   intentionally NOT scoped to .gh-event-edit: this same card also renders
   inside portal-rendered drawers (document-root modal container, outside
   the .gh-event-edit wrapper) opened from these pages. This stylesheet
   only exists while an Events create/edit page is mounted, so the rule
   still never reaches other admin pages (e.g. the Media collection list).
   The separate "Edit Image" pill inside the upload drawer is removed via
   the Media collection's upload config (crop/focalPoint) in Media.ts. */
.upload-relationship-details__edit {
  display: none !important;
}
/* Upload dropzone buttons ("Create New" / "Choose from existing"): flat
   resting background (--gh-ev-upload; hover uses a separate --hover-bg,
   untouched) and the mockup's labels. The label swap hides Payload's text at
   font-size 0 and re-shows the new wording via a pseudo-element at the same
   size, so the global i18n strings (shared with list-page "Create New"
   buttons) stay put. */
.gh-event-edit .upload__createNewToggler,
.gh-event-edit .upload__listToggler {
  --bg-color: var(--gh-ev-upload);
  position: relative;
  left: -31px;
  border: 1px solid var(--gh-border-strong, #4a405c);
  border-radius: 6px;
  transition: all 140ms ease;
}
.gh-event-edit .upload__createNewToggler:hover,
.gh-event-edit .upload__listToggler:hover {
  background-color: var(--gh-aubergine, #32243f) !important;
  border-color: var(--gh-accent, #c9a45c) !important;
}
.gh-event-edit .upload__createNewToggler .btn__label,
.gh-event-edit .upload__listToggler .btn__label {
  font-size: 0;
}
.gh-event-edit .upload__createNewToggler .btn__label::before {
  content: "Upload Image";
  /* --base-body-size is a unitless number in Payload's theme — it must be
     multiplied by 1px (Payload's own pattern) or font-size is invalid and
     the pseudo-element inherits the label's font-size: 0 (invisible text). */
  font-size: calc(var(--base-body-size, 13) * 1px);
}
.gh-event-edit .upload__listToggler .btn__label::before {
  content: "Choose from Media";
  font-size: calc(var(--base-body-size, 13) * 1px);
}
/* iPad Mini and narrower (Payload's mid-break, max-width: 1024px): Payload
   collapses the row to display: block so every field in the row goes
   full width. The row's flex row-gap no longer applies in block layout, and
   Payload renders row children with margins: false (--spacing-field: 0) —
   so Date / Start Time / End Time stack with no vertical gap and scrunch
   together. Restore the exact rhythm the row uses on desktop
   (calc(var(--base) * 0.8), Payload's own row-gap value). Unlayered styles
   here also beat Payload's @layer payload-default rules. */
@media (max-width: 1024px) {
  .gh-event-edit .field-type.row .row__fields > * {
    margin-bottom: calc(var(--base, 16px) * 0.8);
  }
  .gh-event-edit .field-type.row .row__fields > *:last-of-type {
    margin-bottom: 0;
  }
}
/* Mobile: remove the desktop -30px horizontal shifts so Events fields and
   content blocks stay squarely inside the card frame on narrow viewports. */
@media (max-width: 768px) {
  .gh-event-edit .collection-edit__main-wrapper .field-type:not(.field-type .field-type),
  .gh-event-edit .gh-event-primary-field > .field-type__wrap,
  .gh-event-edit .field-type.select:not(.gh-block-option-field) > .field-type__wrap,
  .gh-event-edit .gh-event-time-row .field-type.text > div:not(.field-description),
  .gh-event-edit .upload__createNewToggler,
  .gh-event-edit .upload__listToggler {
    left: 0;
  }
  .gh-event-edit .field-type.row:has(#field-status) > .row__fields {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 12px;
    width: 100%;
  }
}
/* Field helper text */
.gh-event-edit .field-description {
  color: var(--gh-ev-help);
}
`;

type EditViewProps = Parameters<typeof DefaultEditView>[0];

function EventsEditView(props: EditViewProps) {
  return (
    <div className="gh-event-edit">
      <style>{css}</style>
      <DefaultEditView {...props} />
    </div>
  );
}

export default EventsEditView;
