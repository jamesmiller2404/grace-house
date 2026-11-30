"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { UploadField, useConfig, useDocumentInfo, useField, useModal } from "@payloadcms/ui";
import type { UploadFieldClientProps } from "payload";

type MediaDocument = {
  id: number | string;
  alt?: string | null;
  filename?: string | null;
  url?: string | null;
  thumbnailURL?: string | null;
  width?: number | null;
  height?: number | null;
};

type MediaFindResponse = {
  docs?: MediaDocument[];
  page?: number;
  totalPages?: number;
  totalDocs?: number;
};

function getRelationshipID(value: unknown): number | string | null {
  if (typeof value === "number" || typeof value === "string") {
    return value || null;
  }

  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" || typeof id === "string" ? id : null;
  }

  return null;
}

function getMediaDocument(value: unknown): MediaDocument | null {
  if (
    value &&
    typeof value === "object" &&
    "id" in value &&
    ("url" in value || "filename" in value || "alt" in value)
  ) {
    return value as MediaDocument;
  }

  return null;
}

/**
 * Keeps Payload's native upload field and adds a larger, searchable visual
 * browser for choosing an existing document from the Media collection.
 * The form value remains the Media document ID, exactly as for a normal
 * Payload upload field.
 */
const MediaPickerUploadField: React.FC<UploadFieldClientProps> = (props) => {
  const { config } = useConfig();
  const { collectionSlug: sourceCollectionSlug, globalSlug: sourceGlobalSlug } = useDocumentInfo();
  const sourceEntitySlug = sourceCollectionSlug ?? sourceGlobalSlug;
  const fieldRef = useRef<HTMLDivElement>(null);
  const { path, value, setValue } = useField({
    potentiallyStalePath: props.path,
  });
  const { modalState } = useModal();
  const valueRef = useRef(value);
  const previousValueRef = useRef<unknown>(null);
  const baselineOpenCountRef = useRef(0);
  const sawOpenModalRef = useRef(false);
  const restoreTimerRef = useRef<number | null>(null);

  const clearPendingRestore = () => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    previousValueRef.current = null;
    sawOpenModalRef.current = false;
  };

  useEffect(() => {
    valueRef.current = value;
    if (value != null) {
      clearPendingRestore();
    }
  }, [value]);

  useEffect(() => {
    if (previousValueRef.current == null) return;
    const openCount = Object.values(modalState).filter((m) => m?.isOpen).length;
    if (openCount > baselineOpenCountRef.current) {
      sawOpenModalRef.current = true;
    } else if (sawOpenModalRef.current) {
      sawOpenModalRef.current = false;
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
      }
      restoreTimerRef.current = window.setTimeout(() => {
        restoreTimerRef.current = null;
        const prev = previousValueRef.current;
        previousValueRef.current = null;
        if (valueRef.current == null && prev != null) {
          setValue(prev);
        }
      }, 150);
    }
  }, [modalState, setValue]);

  useEffect(() => {
    return () => {
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
      }
    };
  }, []);

  const relationTo = props.field.relationTo;
  const relationCollectionSlug =
    typeof relationTo === "string" ? relationTo : relationTo[0];
  const currentID = useMemo(() => getRelationshipID(value), [value]);
  const pendingOriginUpload = useRef(false);
  const previousMediaID = useRef<number | string | null>(currentID);
  //const isProfilePhoto = path === "image";
  const isProfilePhoto =
    path === "image" || path === "thumbnail" || /^members\.\d+\.image$/.test(path);
  const isPhotoBlock = /^(?:body|blocks)\.\d+\.image$/.test(path);
  const [profilePhoto, setProfilePhoto] = useState<MediaDocument | null>(getMediaDocument(value));

  const apiRoot = useMemo(() => {
    const apiRoute = config.routes.api.replace(/\/$/, "");
    return `${apiRoute}/${relationCollectionSlug}`;
  }, [relationCollectionSlug, config.routes.api]);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaDocument[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMedia, setSelectedMedia] = useState<MediaDocument | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // A source tag is applied only when the native "New Photo" flow changes
  // this field's value. Selecting an existing image in the Media browser
  // never triggers the origin-tag endpoint.
  useEffect(() => {
    if (previousMediaID.current === currentID) return;

    previousMediaID.current = currentID;
    if (!pendingOriginUpload.current) return;

    pendingOriginUpload.current = false;
    if (currentID === null || !sourceEntitySlug || sourceEntitySlug === "media") {
      return;
    }

    void fetch(
      `${apiRoot}/${encodeURIComponent(String(currentID))}/apply-origin-tag`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ sourceCollection: sourceEntitySlug }),
      },
    ).then((response) => {
      if (!response.ok) {
        console.error("Could not apply the Media upload-origin tag.", response.status);
      }
    }).catch((tagError: unknown) => {
      console.error("Could not apply the Media upload-origin tag.", tagError);
    });
  }, [apiRoot, currentID, sourceEntitySlug]);

  // Present one clear path for each action: our "New Photo" button
  // activates Payload's native upload/URL workflow, while the separate
  // Browse Media Library button opens the visual picker below. Hide the
  // native duplicate actions without replacing Payload's upload mechanics.
  useEffect(() => {
    const root = fieldRef.current;
    if (!root) return;

    const simplifyNativeActions = () => {
      const buttons = root.querySelectorAll<HTMLElement>("button, a");
      buttons.forEach((button) => {
        const label = (button.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (label === "create new" || label.includes("create new")) {
          button.hidden = true;
          button.setAttribute("aria-hidden", "true");
          button.tabIndex = -1;
        } else if (label.includes("choose from existing")) {
          button.hidden = true;
          button.setAttribute("aria-hidden", "true");
          button.tabIndex = -1;
        }
      });
    };

    simplifyNativeActions();
    const observer = new MutationObserver(simplifyNativeActions);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  const pendingCreateClick = useRef(false);

  const openNativeUpload = () => {
    const root = fieldRef.current;
    if (!root) return;
    const findCreateButton = () =>
      Array.from(root.querySelectorAll<HTMLElement>("button, a")).find((button) =>
        (button.textContent || "").replace(/\s+/g, " ").trim().toLowerCase().includes("create new"),
      );

    const createButton = findCreateButton();
    if (createButton) {
      pendingCreateClick.current = false;
      pendingOriginUpload.current = true;
      createButton.click();
      return;
    }

    // When an image is already selected, Payload hides "Create New" behind the
    // selected-file card. Save the previous value, clear it so Payload renders
    // "Create New", and restore it if the user closes the drawer without
    // selecting/saving a new photo.
    clearPendingRestore();
    previousValueRef.current = value;
    baselineOpenCountRef.current = Object.values(modalState).filter((m) => m?.isOpen).length;
    sawOpenModalRef.current = false;
    pendingOriginUpload.current = true;
    pendingCreateClick.current = true;
    setValue(null);

    const observer = new MutationObserver(() => {
      if (!pendingCreateClick.current) {
        observer.disconnect();
        return;
      }
      const nextCreateButton = findCreateButton();
      if (nextCreateButton) {
        pendingCreateClick.current = false;
        observer.disconnect();
        nextCreateButton.click();
      }
    });
    observer.observe(root, { childList: true, subtree: true });
    setTimeout(() => {
      if (pendingCreateClick.current) {
        pendingCreateClick.current = false;
        observer.disconnect();
        if (valueRef.current == null && previousValueRef.current != null) {
          setValue(previousValueRef.current);
        }
        clearPendingRestore();
      }
    }, 2000);
  };

  const openPicker = () => {
    pendingOriginUpload.current = false;
    setSearch("");
    setSearchTerm("");
    setPage(1);
    setError("");
    setShowPreview(false);
    setSelectedMedia(getMediaDocument(value));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showPreview) {
          setShowPreview(false);
        } else {
          setOpen(false);
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, showPreview]);

  // Load selected media details only when the form stores an ID rather than
  // a populated document. The displayed preview is derived from the current
  // field value below, so this effect does not synchronously set state.
  useEffect(() => {
    if ((!isProfilePhoto && !isPhotoBlock) || currentID === null || getMediaDocument(value)) {
      return;
    }

    const controller = new AbortController();
    const loadProfilePhoto = async () => {
      try {
        const response = await fetch(
          `${apiRoot}/${encodeURIComponent(String(currentID))}?depth=0`,
          { signal: controller.signal, headers: { Accept: "application/json" } },
        );
        if (!response.ok) return;
        const document = (await response.json()) as MediaDocument;
        if (document && document.id !== undefined) setProfilePhoto(document);
      } catch (fetchError) {
        if (!(fetchError instanceof DOMException && fetchError.name === "AbortError")) {
          // Keep the current preview state; the ID check below prevents stale media from showing.
        }
      }
    };

    void loadProfilePhoto();
    return () => controller.abort();
  }, [apiRoot, currentID, isPhotoBlock, isProfilePhoto, value]);

  const displayedProfilePhoto = getMediaDocument(value) ??
    (profilePhoto && String(profilePhoto.id) === String(currentID) ? profilePhoto : null);

  // Fetch the currently selected Media document when the form stores only its ID.
  useEffect(() => {
    if (!open || currentID === null || selectedMedia) return;

    const controller = new AbortController();

    const loadSelected = async () => {
      try {
        const response = await fetch(
          `${apiRoot}/${encodeURIComponent(String(currentID))}?depth=0`,
          { signal: controller.signal, headers: { Accept: "application/json" } },
        );

        if (!response.ok) return;

        const document = (await response.json()) as MediaDocument;
        if (document && document.id !== undefined) {
          setSelectedMedia(document);
        }
      } catch (fetchError) {
        if (!(fetchError instanceof DOMException && fetchError.name === "AbortError")) {
          // The gallery remains usable even when the current selection cannot be loaded.
        }
      }
    };

    void loadSelected();

    return () => controller.abort();
  }, [apiRoot, currentID, open, selectedMedia]);

  // Debounce text input so mobile users do not trigger a request on every keystroke.
  useEffect(() => {
    if (!open) return;

    const timeout = window.setTimeout(() => {
      setSearchTerm(search.trim());
      setPage(1);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [open, search]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    const loadMedia = async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        depth: "0",
        limit: "24",
        page: String(page),
        sort: "-updatedAt",
      });
      params.set("where[mimeType][like]", "image/");

      if (searchTerm) {
        params.set("where[or][0][filename][like]", searchTerm);
        params.set("where[or][1][alt][like]", searchTerm);
      }

      try {
        const response = await fetch(`${apiRoot}?${params.toString()}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Media request failed (${response.status}).`);
        }

        const result = (await response.json()) as MediaFindResponse;
        setItems(Array.isArray(result.docs) ? result.docs : []);
        setTotalPages(
          typeof result.totalPages === "number" && result.totalPages > 0
            ? result.totalPages
            : 1,
        );
      } catch (fetchError) {
        if (fetchError instanceof DOMException && fetchError.name === "AbortError") {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Could not load the Media library.",
        );
        setItems([]);
        setTotalPages(1);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadMedia();

    return () => controller.abort();
  }, [apiRoot, open, page, searchTerm]);

  const chooseMedia = () => {
    if (!selectedMedia || props.readOnly) return;

    clearPendingRestore();
    pendingOriginUpload.current = false;
    setProfilePhoto(selectedMedia);
    setValue(selectedMedia.id);
    setOpen(false);
  };

  return (
    <div className={`gh-media-picker-field${isProfilePhoto ? " gh-media-picker-field--profile-photo" : ""}${isPhotoBlock ? " gh-media-picker-field--photo-block" : ""}`} ref={fieldRef}>
      <UploadField {...props} />
      {isPhotoBlock && displayedProfilePhoto && currentID !== null && (
        <div className="gh-photo-block-preview">
          {(displayedProfilePhoto.url || displayedProfilePhoto.thumbnailURL) && (
            <img src={displayedProfilePhoto.url || displayedProfilePhoto.thumbnailURL || ""} alt={displayedProfilePhoto.alt || displayedProfilePhoto.filename || "Selected story photo"} />
          )}
          <button
            type="button"
            className="gh-photo-block-preview__remove"
            onClick={() => { clearPendingRestore(); setValue(null); setProfilePhoto(null); }}
            aria-label="Remove photo"
            title="Remove photo"
          >
            ×
          </button>
        </div>
      )}
      {isProfilePhoto && displayedProfilePhoto && currentID !== null && (
        <div className="gh-profile-photo-preview">
          {(displayedProfilePhoto.thumbnailURL || displayedProfilePhoto.url) && (
            <img src={displayedProfilePhoto.thumbnailURL || displayedProfilePhoto.url || ""} alt={displayedProfilePhoto.alt || displayedProfilePhoto.filename || "Selected profile photo"} />
          )}
          <button type="button" className="gh-profile-photo-preview__remove" onClick={() => { clearPendingRestore(); setValue(null); setProfilePhoto(null); }} aria-label="Remove profile photo" title="Remove profile photo">×</button>
        </div>
      )}
      {!props.readOnly && (
        <button
          className="gh-media-picker__new-button"
          type="button"
          onClick={openNativeUpload}
        >
          New Photo
        </button>
      )}

      {!props.readOnly && (
        <button
          className="gh-media-picker__open-button"
          type="button"
          onClick={openPicker}
          aria-haspopup="dialog"
        >
          Browse Media Library
        </button>
      )}

      {open &&
        createPortal(
          <div
            className="gh-media-picker"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <section
              className="gh-media-picker__dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="gh-media-picker-title"
            >
              <header className="gh-media-picker__header">
                <div>
                  <h2 id="gh-media-picker-title">Choose a photo</h2>
                  <p>Browse the Media library and preview a photo before choosing it.</p>
                </div>
                <button
                  className="gh-media-picker__close"
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Media library"
                >
                  ×
                </button>
              </header>

              {!showPreview ? (
                <>
                  <div className="gh-media-picker__search">
                    <label htmlFor="gh-media-picker-search">Search by filename or description</label>
                    <input
                      id="gh-media-picker-search"
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.currentTarget.value)}
                      placeholder="Search photos..."
                    />
                  </div>

                  <div className="gh-media-picker__grid" aria-live="polite">
                    {loading ? (
                      <p className="gh-media-picker__message">Loading photos…</p>
                    ) : error ? (
                      <p className="gh-media-picker__message gh-media-picker__error">{error}</p>
                    ) : items.length === 0 ? (
                      <p className="gh-media-picker__message">
                        {searchTerm ? "No photos match that search." : "There are no photos in the Media library yet."}
                      </p>
                    ) : (
                      items.map((item) => {
                        const imageURL = item.url || item.thumbnailURL;
                        const title = item.alt || item.filename || `Photo ${item.id}`;

                        return (
                          <button
                            className="gh-media-picker__tile"
                            type="button"
                            key={String(item.id)}
                            onClick={() => {
                              setSelectedMedia(item);
                              setShowPreview(true);
                            }}
                          >
                            <span className="gh-media-picker__thumb">
                              {imageURL ? (
                                <img src={imageURL} alt="" loading="lazy" />
                              ) : (
                                <span className="gh-media-picker__no-image">Preview unavailable</span>
                              )}
                            </span>
                            <span className="gh-media-picker__tile-title">{title}</span>
                            {item.filename && item.filename !== title && (
                              <span className="gh-media-picker__filename">{item.filename}</span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <footer className="gh-media-picker__footer">
                    <span className="gh-media-picker__page">
                      Page {page} of {totalPages}
                    </span>
                    <div className="gh-media-picker__page-actions">
                      <button
                        type="button"
                        className="gh-media-picker__secondary"
                        onClick={() => setPage((current) => Math.max(1, current - 1))}
                        disabled={page <= 1 || loading}
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        className="gh-media-picker__secondary"
                        onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                        disabled={page >= totalPages || loading}
                      >
                        Next
                      </button>
                    </div>
                  </footer>
                </>
              ) : (
                <div className="gh-media-picker__preview">
                  <button
                    type="button"
                    className="gh-media-picker__back"
                    onClick={() => setShowPreview(false)}
                  >
                    ← Back to photos
                  </button>

                  {selectedMedia?.url || selectedMedia?.thumbnailURL ? (
                    <img
                      className="gh-media-picker__preview-image"
                      src={selectedMedia.url || selectedMedia.thumbnailURL || ""}
                      alt={selectedMedia.alt || selectedMedia.filename || "Selected photo"}
                    />
                  ) : (
                    <div className="gh-media-picker__preview-unavailable">
                      A larger preview is not available for this photo.
                    </div>
                  )}

                  <div className="gh-media-picker__preview-details">
                    <strong>
                      {selectedMedia?.alt || selectedMedia?.filename || "Selected photo"}
                    </strong>
                    {selectedMedia?.filename && <span>{selectedMedia.filename}</span>}
                    {selectedMedia?.width && selectedMedia?.height && (
                      <span>
                        {selectedMedia.width} × {selectedMedia.height} pixels
                      </span>
                    )}
                  </div>

                  <div className="gh-media-picker__preview-actions">
                    <button
                      type="button"
                      className="gh-media-picker__secondary"
                      onClick={() => setOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="gh-media-picker__choose"
                      onClick={chooseMedia}
                      disabled={!selectedMedia}
                    >
                      Use this photo
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default MediaPickerUploadField;
