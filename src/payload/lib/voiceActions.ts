/**
 * Client-side DOM & API action executors for the Grace House Payload admin voice assistant.
 *
 * All helpers operate strictly through the live Payload admin UI and authenticated
 * Payload REST endpoints so Payload's own validation, unsaved-changes guard, and
 * role-based access controls stay intact.
 */

import type {
  ContentBlockVoiceType,
  SearchableCollectionSlug,
} from "./voiceCommands";

export type ActionResult = {
  ok: boolean;
  message: string;
  /** Optional admin-relative path to navigate to if no in-page control matched. */
  fallbackNavigatePath?: string;
};

export type BlockDeleteCandidate =
  | {
      kind: "single";
      rowEl: HTMLElement;
      blockNumber: number;
      label: string;
    }
  | {
      kind: "all";
      container: HTMLElement;
      count: number;
      label: string;
    };

export type EntitySearchMatch = {
  id: string | number;
  title: string;
  collectionSlug: SearchableCollectionSlug;
  collectionLabel: string;
  path: string;
};

const BLOCK_TYPE_BUTTON_LABELS: Record<ContentBlockVoiceType, string> = {
  Heading: "Heading",
  Paragraph: "Paragraph",
  Photo: "Photo",
  Video: "Video",
  ImageText: "Image + Text",
  Callout: "Callout / Quote",
  Button: "Button / CTA",
  Divider: "Divider",
  Spacer: "Spacer",
};

const COLLECTION_CREATE_LABELS: Record<string, string> = {
  stories: "Story",
  events: "Event",
  media: "Media Item",
  "media-tags": "Media Tag",
  faq: "Common Question",
  "custom-pages": "Custom Page",
  "news-and-support": "News & Support Item",
  users: "User",
  hero: "Hero",
  intro: "Intro",
  "get-help-now": "Get Help Now",
  "mission-page": "Mission Page",
  donate: "Donate",
  board: "Board",
  "feeding-the-streets": "Feeding the Streets",
};

const SEARCHABLE_COLLECTIONS: Array<{
  slug: SearchableCollectionSlug;
  label: string;
  titleField: string;
}> = [
  { slug: "stories", label: "Lives Changed", titleField: "name" },
  { slug: "events", label: "Events", titleField: "title" },
  { slug: "custom-pages", label: "Custom Pages", titleField: "title" },
  { slug: "news-and-support", label: "News & Support", titleField: "title" },
  { slug: "faq", label: "Common Questions", titleField: "question" },
];

function isVisible(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if (el.hidden || el.getAttribute("aria-hidden") === "true") return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function isDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) return true;
  if (el.getAttribute("aria-disabled") === "true") return true;
  return false;
}

function normalizedText(el: Element): string {
  return (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Returns the topmost visible element matching a CSS selector (elements later in
 * DOM order win, which naturally prioritizes open drawers/modals portaled into
 * document.body).
 */
function findTopmostVisible(selector: string, root: ParentNode = document): HTMLElement | null {
  const candidates = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(isVisible);
  return candidates.length > 0 ? candidates[candidates.length - 1] : null;
}

function scrollIntoCenter(el: HTMLElement) {
  el.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function getCurrentCollectionSlug(
  pathname: string,
  adminRoute: string,
): string | null {
  const normalizedAdmin = adminRoute.replace(/\/$/, "");
  const relative = pathname.startsWith(normalizedAdmin)
    ? pathname.slice(normalizedAdmin.length)
    : pathname;
  const match = relative.match(/^\/collections\/([^/?#]+)/);
  return match?.[1] ?? null;
}

export function triggerSaveAction(mode: "save" | "draft" | "publish"): ActionResult {
  if (mode === "draft") {
    const draftBtn = findTopmostVisible("#action-save-draft");
    if (!draftBtn) {
      return {
        ok: false,
        message: "Save Draft is not available on this page.",
      };
    }
    if (isDisabled(draftBtn)) {
      return {
        ok: false,
        message:
          draftBtn.title ||
          "Save Draft is currently disabled (no unsaved changes or already published).",
      };
    }
    draftBtn.click();
    return { ok: true, message: "Saving draft..." };
  }

  const saveBtn = findTopmostVisible("#action-save");
  if (!saveBtn) {
    return {
      ok: false,
      message:
        mode === "publish"
          ? "There is no Publish button on this page."
          : "There is no Save button on this page.",
    };
  }
  if (isDisabled(saveBtn)) {
    return {
      ok: false,
      message: "Nothing to save right now (no unsaved changes).",
    };
  }

  const label = (saveBtn.textContent || "").replace(/\s+/g, " ").trim();
  saveBtn.click();
  return {
    ok: true,
    message: label ? `Triggered "${label}".` : mode === "publish" ? "Publishing..." : "Saving...",
  };
}

export function hasOpenPayloadConfirmationModal(): boolean {
  const modal = findTopmostVisible(".confirmation-modal");
  if (!modal) return false;
  return Boolean(
    modal.querySelector("#confirm-action") || modal.querySelector("#confirm-cancel"),
  );
}

export function triggerPayloadConfirmationModal(
  decision: "confirm" | "cancel",
): ActionResult {
  const modal = findTopmostVisible(".confirmation-modal");
  if (!modal) {
    return { ok: false, message: "No confirmation dialog is open." };
  }

  const selector = decision === "confirm" ? "#confirm-action" : "#confirm-cancel";
  const btn = modal.querySelector<HTMLElement>(selector);
  if (!btn || !isVisible(btn) || isDisabled(btn)) {
    return {
      ok: false,
      message:
        decision === "confirm"
          ? "Confirm button is not available right now."
          : "Cancel button is not available right now.",
    };
  }

  const label = (btn.textContent || "").replace(/\s+/g, " ").trim();
  btn.click();
  return {
    ok: true,
    message: label
      ? `Selected "${label}".`
      : decision === "confirm"
        ? "Confirmed."
        : "Canceled.",
  };
}

export function triggerDocControlAction(control: "cancel" | "done"): ActionResult {
  // If an overlay modal or drawer is open, "cancel" closes it first.
  if (control === "cancel") {
    const overlayClose =
      findTopmostVisible(".gh-media-picker__close") ||
      findTopmostVisible(".gh-story-preview-close") ||
      findTopmostVisible(".gh-bulk-upload__close") ||
      findTopmostVisible("button[aria-label='Close'], .doc-drawer__header-close, .drawer__close");

    if (overlayClose && !isDisabled(overlayClose)) {
      overlayClose.click();
      return { ok: true, message: "Closed dialog." };
    }
  }

  // Look inside the topmost visible .doc-controls bar for Cancel or Done.
  const controlBars = Array.from(document.querySelectorAll<HTMLElement>(".doc-controls")).filter(
    isVisible,
  );
  const activeBar = controlBars[controlBars.length - 1];

  if (activeBar) {
    const target = Array.from(activeBar.querySelectorAll<HTMLElement>("a, button")).find(
      (el) => isVisible(el) && normalizedText(el) === control,
    );
    if (target && !isDisabled(target)) {
      target.click();
      return {
        ok: true,
        message: control === "cancel" ? "Canceled." : "Done.",
      };
    }
  }

  // Secondary fallback: look for a confirmation modal button with matching label.
  const modalMatch = Array.from(
    document.querySelectorAll<HTMLElement>("[role='dialog'] button, .confirmation-modal button"),
  ).find((el) => isVisible(el) && !isDisabled(el) && normalizedText(el) === control);

  if (modalMatch) {
    modalMatch.click();
    return {
      ok: true,
      message: control === "cancel" ? "Canceled." : "Done.",
    };
  }

  return {
    ok: false,
    message: `No "${control === "cancel" ? "Cancel" : "Done"}" button found on this page.`,
  };
}

export function findContentBlocksContainer(): HTMLElement | null {
  const preferredSelectors = [
    ".gh-story-body-field",
    "#field-body",
    "#field-blocks",
    "[id$='-blocks'].array-field",
    "[id$='-body'].array-field",
  ];

  for (const selector of preferredSelectors) {
    const container = findTopmostVisible(selector);
    if (container && container.querySelector(".array-field__add-row, .array-field__row")) {
      return container;
    }
  }

  // Fallback: any visible array-field whose Add button mentions "block".
  const allArrays = Array.from(document.querySelectorAll<HTMLElement>(".array-field")).filter(
    isVisible,
  );
  const blockArray = allArrays.find((arr) => {
    const addBtn = arr.querySelector<HTMLElement>(".array-field__add-row");
    return addBtn && isVisible(addBtn) && normalizedText(addBtn).includes("block");
  });
  if (blockArray) return blockArray;

  // Last resort: if there's a single visible array-field on the page, use it.
  return allArrays.length === 1 ? allArrays[0] : null;
}

function findBlockTypeButton(
  row: HTMLElement,
  blockType: ContentBlockVoiceType,
): HTMLButtonElement | null {
  const wantedLabel = BLOCK_TYPE_BUTTON_LABELS[blockType].toLowerCase();
  const buttons = Array.from(
    row.querySelectorAll<HTMLButtonElement>(".gh-block-type-field__button"),
  );
  return buttons.find((btn) => normalizedText(btn) === wantedLabel) ?? null;
}

export function triggerAddBlockAction(
  blockType?: ContentBlockVoiceType,
  onRowMounted?: (rowEl: HTMLElement) => void,
): ActionResult {
  const container = findContentBlocksContainer();
  if (!container) {
    return {
      ok: false,
      message: "No content blocks section is available on this page.",
    };
  }

  const addButton = Array.from(
    container.querySelectorAll<HTMLElement>(":scope > .array-field__add-row, .array-field__add-row"),
  ).find((btn) => isVisible(btn) && !isDisabled(btn));

  if (!addButton) {
    return {
      ok: false,
      message: "Could not find an active Add Block button on this page.",
    };
  }

  const prevRowCount = container.querySelectorAll(".array-field__row").length;
  addButton.click();

  // Wait for Payload's async server-action row insertion:
  // Phase 1: wait for the new .array-field__row wrapper to appear.
  // Phase 2: wait for Payload's <ShimmerEffect /> loading state to finish
  //          rendering .gh-block-type-field__button, then select the requested type.
  let rowMountedNotified = false;
  let typeClickedOnce = false;
  let attempts = 0;
  const maxAttempts = 75;

  const pollForNewRow = () => {
    const rows = Array.from(container.querySelectorAll<HTMLElement>(".array-field__row"));
    if (rows.length > prevRowCount) {
      const newestRow = rows[rows.length - 1];

      if (!rowMountedNotified) {
        rowMountedNotified = true;
        scrollIntoCenter(newestRow);
        onRowMounted?.(newestRow);
      }

      if (!blockType) return;

      const targetBtn = findBlockTypeButton(newestRow, blockType);
      if (targetBtn && !targetBtn.disabled) {
        if (targetBtn.getAttribute("aria-pressed") === "true") {
          scrollIntoCenter(newestRow);
          return;
        }
        targetBtn.click();
        if (typeClickedOnce) {
          scrollIntoCenter(newestRow);
          return;
        }
        typeClickedOnce = true;
        // Re-check shortly after in case Payload was still finishing field hydration.
        attempts += 1;
        if (attempts < maxAttempts) {
          window.setTimeout(pollForNewRow, 140);
        }
        return;
      }
    }

    attempts += 1;
    if (attempts < maxAttempts) {
      window.setTimeout(pollForNewRow, 80);
    }
  };
  window.setTimeout(pollForNewRow, 80);

  return {
    ok: true,
    message: blockType
      ? `Added a new ${BLOCK_TYPE_BUTTON_LABELS[blockType]} block.`
      : "Added a new block.",
  };
}

function describeBlockRow(row: HTMLElement, blockNumber: number): string {
  const selectedType = row.querySelector<HTMLElement>(".gh-block-type-field__button.is-selected");
  const typeLabel = selectedType
    ? (selectedType.textContent || "").replace(/\s+/g, " ").trim()
    : "";
  if (typeLabel) {
    return `Block ${blockNumber} (${typeLabel})`;
  }
  const headerText = (
    row.querySelector<HTMLElement>(".array-field__row-header")?.textContent || ""
  )
    .replace(/\s+/g, " ")
    .trim();
  return headerText ? `Block ${blockNumber} (${headerText.slice(0, 32)})` : `Block ${blockNumber}`;
}

export function clearBlockDeleteHighlight(rowEl: HTMLElement | null) {
  if (rowEl && rowEl.isConnected) {
    rowEl.classList.remove("gh-voice-block-target");
  }
  document
    .querySelectorAll<HTMLElement>(".gh-voice-block-target")
    .forEach((el) => el.classList.remove("gh-voice-block-target"));
}

/**
 * Resolves which content block row should be removed, scrolls to it, and
 * highlights it so the user can confirm before deletion.
 */
export function resolveBlockForDeletion(
  target: "active" | "last" | "all" | number,
  activeRowEl: HTMLElement | null,
): { candidate: BlockDeleteCandidate } | { error: string } {
  const container = findContentBlocksContainer();
  if (!container) {
    return { error: "No content blocks found on this page." };
  }

  const rows = Array.from(container.querySelectorAll<HTMLElement>(".array-field__row")).filter(
    isVisible,
  );

  if (rows.length === 0) {
    return { error: "There are no blocks to remove on this page." };
  }

  if (target === "all") {
    clearBlockDeleteHighlight(null);
    rows.forEach((row) => row.classList.add("gh-voice-block-target"));
    scrollIntoCenter(rows[0]);
    return {
      candidate: {
        kind: "all",
        container,
        count: rows.length,
        label: rows.length === 1 ? describeBlockRow(rows[0], 1) : `all ${rows.length} blocks`,
      },
    };
  }

  let targetRow: HTMLElement | null = null;
  let blockNumber = 1;

  if (target === "last") {
    targetRow = rows[rows.length - 1];
    blockNumber = rows.length;
  } else if (typeof target === "number") {
    if (target < 1 || target > rows.length) {
      return {
        error:
          rows.length === 1
            ? "There is only 1 block on this page."
            : `There are only ${rows.length} blocks on this page (try 1–${rows.length}).`,
      };
    }
    targetRow = rows[target - 1];
    blockNumber = target;
  } else {
    // "active" — prefer the row the user last clicked/focused/added inside this container.
    if (activeRowEl && activeRowEl.isConnected) {
      const idx = rows.indexOf(activeRowEl);
      if (idx !== -1) {
        targetRow = rows[idx];
        blockNumber = idx + 1;
      }
    }
    if (!targetRow && rows.length === 1) {
      targetRow = rows[0];
      blockNumber = 1;
    }
    if (!targetRow) {
      return {
        error: `Tap a block first to make it active, or say "remove block 1"–"remove block ${rows.length}".`,
      };
    }
  }

  clearBlockDeleteHighlight(null);
  targetRow.classList.add("gh-voice-block-target");
  scrollIntoCenter(targetRow);

  return {
    candidate: {
      kind: "single",
      rowEl: targetRow,
      blockNumber,
      label: describeBlockRow(targetRow, blockNumber),
    },
  };
}

function clickRemoveOnRow(rowEl: HTMLElement): Promise<boolean> {
  return new Promise((resolve) => {
    if (!rowEl.isConnected) {
      resolve(false);
      return;
    }
    const menuBtn = rowEl.querySelector<HTMLElement>(".array-actions__button");
    if (!menuBtn || !isVisible(menuBtn) || isDisabled(menuBtn)) {
      resolve(false);
      return;
    }

    menuBtn.click();

    let attempts = 0;
    const maxAttempts = 18;
    const pollRemove = () => {
      const removeBtn = findTopmostVisible(".array-actions__remove");
      if (removeBtn && !isDisabled(removeBtn)) {
        removeBtn.click();
        resolve(true);
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        window.setTimeout(pollRemove, 50);
      } else {
        resolve(false);
      }
    };
    window.setTimeout(pollRemove, 40);
  });
}

function waitForRowCountBelow(container: HTMLElement, previousCount: number): Promise<void> {
  return new Promise((resolve) => {
    let attempts = 0;
    const check = () => {
      const current = container.querySelectorAll(".array-field__row").length;
      if (current < previousCount || attempts >= 20) {
        resolve();
        return;
      }
      attempts += 1;
      window.setTimeout(check, 50);
    };
    window.setTimeout(check, 50);
  });
}

/**
 * Clicks Payload's row-actions menu button and then triggers its Remove option
 * (sequentially from last to first when removing all blocks).
 */
export function executeDeleteBlockRow(candidate: BlockDeleteCandidate): ActionResult {
  clearBlockDeleteHighlight(candidate.kind === "single" ? candidate.rowEl : null);

  if (candidate.kind === "all") {
    if (!candidate.container.isConnected) {
      return { ok: false, message: "Blocks section is no longer on the page." };
    }

    const removeAllSequentially = async () => {
      const maxSteps = Math.max(candidate.count + 2, 1);
      for (let step = 0; step < maxSteps; step += 1) {
        const rows = Array.from(
          candidate.container.querySelectorAll<HTMLElement>(".array-field__row"),
        ).filter(isVisible);
        if (rows.length === 0) break;

        const prevCount = rows.length;
        const lastRow = rows[rows.length - 1];
        const clicked = await clickRemoveOnRow(lastRow);
        if (!clicked) break;
        await waitForRowCountBelow(candidate.container, prevCount);
      }
    };

    void removeAllSequentially();
    return {
      ok: true,
      message: `Removed ${candidate.label}.`,
    };
  }

  if (!candidate.rowEl.isConnected) {
    return {
      ok: false,
      message: `${candidate.label} is no longer on the page.`,
    };
  }

  const menuBtn = candidate.rowEl.querySelector<HTMLElement>(".array-actions__button");
  if (!menuBtn || !isVisible(menuBtn) || isDisabled(menuBtn)) {
    return {
      ok: false,
      message: `Could not open the actions menu for ${candidate.label}.`,
    };
  }

  void clickRemoveOnRow(candidate.rowEl);

  return {
    ok: true,
    message: `Removed ${candidate.label}.`,
  };
}

function findBestMediaPickerField(): HTMLElement | null {
  const fields = Array.from(
    document.querySelectorAll<HTMLElement>(".gh-media-picker-field"),
  ).filter(isVisible);

  if (fields.length === 0) return null;

  // Prefer an empty photo field (no selected preview yet) so "add a photo" fills
  // the next open slot (such as a newly added Photo block or empty portrait).
  const emptyFields = fields.filter((field) => {
    const hasCustomPreview = Boolean(
      field.querySelector(".gh-photo-block-preview, .gh-profile-photo-preview"),
    );
    const hasNativeSelected = Boolean(
      field.querySelector(".upload-relationship-details, .file-details"),
    );
    return !hasCustomPreview && !hasNativeSelected;
  });

  if (emptyFields.length > 0) {
    // Prefer the most recently added empty photo block if present, else the first empty field.
    for (let i = emptyFields.length - 1; i >= 0; i -= 1) {
      if (emptyFields[i].classList.contains("gh-media-picker-field--photo-block")) {
        return emptyFields[i];
      }
    }
    return emptyFields[0];
  }

  return fields[fields.length - 1];
}

export function triggerAddPhotoAction(mode: "upload" | "browse" | "memory"): ActionResult {
  if (mode === "memory") {
    const memoriesCheckbox = document.querySelector<HTMLInputElement>(
      ".gh-photo-memories-heading input[type='checkbox']",
    );
    if (memoriesCheckbox && !memoriesCheckbox.checked) {
      memoriesCheckbox.click();
    }

    const tryClickAddMemory = (remainingTries: number) => {
      const memoriesBtn = findTopmostVisible(".gh-memories-section .array-field__add-row");
      if (memoriesBtn && !isDisabled(memoriesBtn)) {
        memoriesBtn.click();
        scrollIntoCenter(memoriesBtn);
        return true;
      }
      if (remainingTries > 0) {
        window.setTimeout(() => tryClickAddMemory(remainingTries - 1), 120);
      }
      return false;
    };

    if (memoriesCheckbox || document.querySelector(".gh-memories-section")) {
      tryClickAddMemory(12);
      return { ok: true, message: "Added a photo slot in Their Photo Memories." };
    }
    return {
      ok: false,
      message: "Photo Memories is only available on a Story page.",
    };
  }

  const pickerField = findBestMediaPickerField();

  if (pickerField) {
    scrollIntoCenter(pickerField);

    if (mode === "browse") {
      const browseBtn = pickerField.querySelector<HTMLElement>(".gh-media-picker__open-button");
      if (browseBtn && isVisible(browseBtn) && !isDisabled(browseBtn)) {
        browseBtn.click();
        return { ok: true, message: "Opened Media Library picker." };
      }
    }

    const newPhotoBtn = pickerField.querySelector<HTMLElement>(".gh-media-picker__new-button");
    if (newPhotoBtn && isVisible(newPhotoBtn) && !isDisabled(newPhotoBtn)) {
      newPhotoBtn.click();
      return {
        ok: true,
        message: "Opened photo upload drawer — tap to choose or take a photo.",
      };
    }

    const browseBtn = pickerField.querySelector<HTMLElement>(".gh-media-picker__open-button");
    if (browseBtn && isVisible(browseBtn) && !isDisabled(browseBtn)) {
      browseBtn.click();
      return { ok: true, message: "Opened Media Library picker." };
    }
  }

  // Not on a page with an inline photo field — navigate to Media Library / Create Media.
  if (mode === "browse") {
    return {
      ok: true,
      message: "Opening Media Library...",
      fallbackNavigatePath: "/collections/media",
    };
  }

  return {
    ok: true,
    message: "Opening Media upload — tap to choose or take a photo.",
    fallbackNavigatePath: "/collections/media/create",
  };
}

/**
 * Context-aware "new" / "create new" action:
 *  - On a collection list view, clicks Payload's Create New button.
 *  - Inside any creatable collection (list or edit page), navigates to
 *    `/collections/<slug>/create`.
 *  - Outside a collection (e.g. Dashboard or Globals), prompts the user.
 */
export function triggerCreateNewInContextAction(
  pathname: string,
  adminRoute: string,
): ActionResult {
  const createBtn = findTopmostVisible(".list-create-new-doc__create-new-button");
  if (createBtn && !isDisabled(createBtn)) {
    createBtn.click();
    return { ok: true, message: "Opening Create New..." };
  }

  const slug = getCurrentCollectionSlug(pathname, adminRoute);
  if (slug && COLLECTION_CREATE_LABELS[slug]) {
    return {
      ok: true,
      message: `Creating a new ${COLLECTION_CREATE_LABELS[slug]}...`,
      fallbackNavigatePath: `/collections/${slug}/create`,
    };
  }

  return {
    ok: false,
    message: 'Open a collection first, or say "new story", "new event", or "new question".',
  };
}

export function triggerNotificationsAction(
  target: "open" | "close" | "toggle",
): ActionResult {
  // Prefer the explicit NotificationBell custom event so "open" stays open and "close" stays closed.
  const event = new CustomEvent("gh:voice-notifications", {
    cancelable: true,
    detail: { target },
  });
  const handledByBell = !window.dispatchEvent(event);
  if (handledByBell) {
    return {
      ok: true,
      message:
        target === "close" ? "Closed notifications." : "Opened notifications.",
    };
  }

  const bellBtn = findTopmostVisible('button[aria-label^="Notifications"]');
  if (bellBtn && !isDisabled(bellBtn)) {
    const isExpanded = bellBtn.getAttribute("aria-expanded") === "true";
    if (
      target === "toggle" ||
      (target === "open" && !isExpanded) ||
      (target === "close" && isExpanded)
    ) {
      bellBtn.click();
    }
    return {
      ok: true,
      message:
        target === "close" ? "Closed notifications." : "Opened notifications.",
    };
  }

  return {
    ok: false,
    message: "Notifications bell is not available on this screen.",
  };
}

export function triggerPreviewAction(): ActionResult {
  const previewBtn =
    findTopmostVisible(".gh-story-preview-launch") ||
    Array.from(document.querySelectorAll<HTMLElement>("button")).find(
      (btn) => isVisible(btn) && !isDisabled(btn) && normalizedText(btn).includes("preview"),
    );

  if (previewBtn) {
    previewBtn.click();
    return { ok: true, message: "Opened preview." };
  }
  return {
    ok: false,
    message: "Preview is not available on this page.",
  };
}

/**
 * Searches Stories (Lives Changed), Events, Custom Pages, News & Support, and
 * Common Questions via Payload's authenticated REST API (zero external cost).
 */
export async function searchEntitiesByName(
  apiRoot: string,
  query: string,
  options: {
    collectionHint?: SearchableCollectionSlug;
    currentCollectionSlug?: string | null;
  } = {},
): Promise<EntitySearchMatch[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const fetchCollection = async (
    entry: (typeof SEARCHABLE_COLLECTIONS)[number],
  ): Promise<EntitySearchMatch[]> => {
    const params = new URLSearchParams({
      depth: "0",
      limit: "6",
    });
    params.set(`where[${entry.titleField}][contains]`, trimmed);

    try {
      const response = await fetch(
        `${apiRoot}/${entry.slug}?${params.toString()}`,
        {
          credentials: "include",
          headers: { Accept: "application/json" },
        },
      );
      if (!response.ok) return [];
      const data = (await response.json()) as {
        docs?: Array<Record<string, unknown>>;
      };
      if (!Array.isArray(data.docs)) return [];

      return data.docs
        .map((doc): EntitySearchMatch | null => {
          const id = doc.id;
          const rawTitle = doc[entry.titleField];
          if (
            (typeof id !== "string" && typeof id !== "number") ||
            typeof rawTitle !== "string" ||
            !rawTitle.trim()
          ) {
            return null;
          }
          return {
            id,
            title: rawTitle.trim(),
            collectionSlug: entry.slug,
            collectionLabel: entry.label,
            path: `/collections/${entry.slug}/${encodeURIComponent(String(id))}`,
          };
        })
        .filter((item): item is EntitySearchMatch => item !== null);
    } catch {
      return [];
    }
  };

  let rawMatches: EntitySearchMatch[] = [];

  if (options.collectionHint) {
    const hinted = SEARCHABLE_COLLECTIONS.find((c) => c.slug === options.collectionHint);
    if (hinted) {
      rawMatches = await fetchCollection(hinted);
    }
  }

  if (rawMatches.length === 0) {
    const allResults = await Promise.all(SEARCHABLE_COLLECTIONS.map(fetchCollection));
    rawMatches = allResults.flat();
  }

  const lowerQuery = trimmed.toLowerCase();
  const scoreMatch = (item: EntitySearchMatch): number => {
    const lowerTitle = item.title.toLowerCase();
    let score = 0;
    if (lowerTitle === lowerQuery) score += 100;
    else if (lowerTitle.startsWith(lowerQuery)) score += 60;
    else if (lowerTitle.includes(lowerQuery)) score += 30;

    if (options.collectionHint && item.collectionSlug === options.collectionHint) {
      score += 40;
    }
    if (
      options.currentCollectionSlug &&
      item.collectionSlug === options.currentCollectionSlug
    ) {
      score += 25;
    }
    return score;
  };

  rawMatches.sort((a, b) => scoreMatch(b) - scoreMatch(a));
  return rawMatches.slice(0, 8);
}

export function insertDictatedText(
  text: string,
  targetElement: HTMLElement | null,
): ActionResult {
  const el =
    targetElement && targetElement.isConnected
      ? targetElement
      : (document.activeElement as HTMLElement | null);

  if (!el) {
    return {
      ok: false,
      message: 'Tap a text box first, then say "Dictate ...".',
    };
  }

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el.readOnly || el.disabled) {
      return { ok: false, message: "That field cannot be edited." };
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const prefix = el.value.slice(0, start);
    const suffix = el.value.slice(end);
    const needsLeadingSpace = prefix.length > 0 && !/\s$/.test(prefix);
    const nextValue = `${prefix}${needsLeadingSpace ? " " : ""}${text}${suffix}`;

    const prototype =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    if (setter) {
      setter.call(el, nextValue);
    } else {
      el.value = nextValue;
    }

    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.focus();
    return { ok: true, message: `Inserted "${text}".` };
  }

  const editable = el.isContentEditable
    ? el
    : el.closest<HTMLElement>("[contenteditable='true']");

  if (editable) {
    editable.focus();
    const insertion =
      (editable.textContent || "").trim().length > 0 ? ` ${text}` : text;
    // Dispatch a beforeinput event for Lexical; fall back to execCommand for plain contenteditable.
    const beforeInput = new InputEvent("beforeinput", {
      bubbles: true,
      cancelable: true,
      inputType: "insertText",
      data: insertion,
    });
    const handled = !editable.dispatchEvent(beforeInput);
    if (!handled) {
      document.execCommand("insertText", false, insertion);
    }
    return { ok: true, message: `Inserted "${text}".` };
  }

  return {
    ok: false,
    message: 'Tap inside a text field first, then say "Dictate ...".',
  };
}
