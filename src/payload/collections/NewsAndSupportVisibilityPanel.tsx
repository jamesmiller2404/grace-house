"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { BeforeListClientProps } from "payload";

type VisibilityState = {
  pageEnabled: boolean;
  showNews: boolean;
  showSupport: boolean;
};

const defaultState: VisibilityState = {
  pageEnabled: true,
  showNews: true,
  showSupport: true,
};

const NewsAndSupportVisibilityPanel: React.FC<BeforeListClientProps> = () => {
  const pathname = usePathname();
  const isNewsAndSupportList = /\/collections\/news-and-support\/?$/.test(
    pathname,
  );

  const [state, setState] = useState<VisibilityState>(defaultState);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isNewsAndSupportList) return;

    const controller = new AbortController();

    const loadSettings = async () => {
      try {
        const res = await fetch(
          "/api/globals/news-and-support-settings?depth=0",
          {
            credentials: "include",
            signal: controller.signal,
            headers: { Accept: "application/json" },
          },
        );
        if (!res.ok) throw new Error("Failed to load visibility settings.");
        const data = (await res.json()) as Partial<VisibilityState>;
        setState({
          pageEnabled: data.pageEnabled !== false,
          showNews: data.showNews !== false,
          showSupport: data.showSupport !== false,
        });
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setErrorMessage("Could not load visibility settings.");
        }
      } finally {
        setLoaded(true);
      }
    };

    void loadSettings();
    return () => controller.abort();
  }, [isNewsAndSupportList]);

  if (!isNewsAndSupportList) return null;

  const isPageLive = state.pageEnabled && (state.showNews || state.showSupport);
  const hiddenBecauseBothOff =
    state.pageEnabled && !state.showNews && !state.showSupport;

  const liveBadgeText = !isPageLive
    ? "Page Hidden"
    : state.showNews && state.showSupport
      ? "Live: News & Support"
      : state.showNews
        ? "Live: News only"
        : "Live: Support only";

  async function updateField(key: keyof VisibilityState) {
    if (saving) return;
    const previous = state;
    const next: VisibilityState = { ...state, [key]: !state[key] };

    setState(next);
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/globals/news-and-support-settings", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(next),
      });

      if (!res.ok) {
        throw new Error("Could not save visibility settings.");
      }

      const data = (await res.json()) as {
        result?: Partial<VisibilityState>;
      } & Partial<VisibilityState>;
      const saved = data.result ?? data;
      setState({
        pageEnabled: saved.pageEnabled !== false,
        showNews: saved.showNews !== false,
        showSupport: saved.showSupport !== false,
      });
      setStatusMessage("Saved");
    } catch {
      setState(previous);
      setErrorMessage("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="gh-ns-visibility"
      aria-label="News and Support visibility controls"
    >
      <div className="gh-ns-visibility__header">
        <div>
          <h2 className="gh-ns-visibility__title">Page &amp; Section Visibility</h2>
          <p className="gh-ns-visibility__subtitle">
            Control whether the News &amp; Support page and each of its sections
            appear on the live site.
          </p>
        </div>
        <div className="gh-ns-visibility__meta">
          {saving && (
            <span className="gh-ns-visibility__saving">Saving…</span>
          )}
          {!saving && statusMessage && (
            <span className="gh-ns-visibility__saved">{statusMessage}</span>
          )}
          <span
            className={`gh-ns-visibility__badge ${
              isPageLive ? "is-live" : "is-hidden"
            }`}
          >
            {loaded ? liveBadgeText : "Loading…"}
          </span>
        </div>
      </div>

      <div className="gh-ns-visibility__grid">
        <div className="gh-ns-visibility__item">
          <div className="gh-ns-visibility__item-text">
            <span className="gh-ns-visibility__item-label">
              News &amp; Support Page
            </span>
            <span className="gh-ns-visibility__item-desc">
              Turn off to hide the page and remove it from the About menu.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.pageEnabled}
            aria-label="Toggle News and Support Page"
            disabled={!loaded || saving}
            onClick={() => void updateField("pageEnabled")}
            className={`gh-ns-switch ${state.pageEnabled ? "is-on" : ""}`}
          >
            <span className="gh-ns-switch__thumb" />
          </button>
        </div>

        <div
          className={`gh-ns-visibility__item ${
            !state.pageEnabled ? "is-dimmed" : ""
          }`}
        >
          <div className="gh-ns-visibility__item-text">
            <span className="gh-ns-visibility__item-label">In the News</span>
            <span className="gh-ns-visibility__item-desc">
              Show external news articles on the page.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.showNews}
            aria-label="Toggle In the News section"
            disabled={!loaded || saving || !state.pageEnabled}
            onClick={() => void updateField("showNews")}
            className={`gh-ns-switch ${state.showNews ? "is-on" : ""}`}
          >
            <span className="gh-ns-switch__thumb" />
          </button>
        </div>

        <div
          className={`gh-ns-visibility__item ${
            !state.pageEnabled ? "is-dimmed" : ""
          }`}
        >
          <div className="gh-ns-visibility__item-text">
            <span className="gh-ns-visibility__item-label">
              Letters of Support
            </span>
            <span className="gh-ns-visibility__item-desc">
              Show community letters of support on the page.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.showSupport}
            aria-label="Toggle Letters of Support section"
            disabled={!loaded || saving || !state.pageEnabled}
            onClick={() => void updateField("showSupport")}
            className={`gh-ns-switch ${state.showSupport ? "is-on" : ""}`}
          >
            <span className="gh-ns-switch__thumb" />
          </button>
        </div>
      </div>

      {hiddenBecauseBothOff && (
        <p className="gh-ns-visibility__notice">
          Both sections are turned off, so the News &amp; Support page and its
          navigation link are currently hidden on the live site.
        </p>
      )}

      {errorMessage && (
        <p className="gh-ns-visibility__error" role="alert">
          {errorMessage}
        </p>
      )}

      <style>{`
        .gh-ns-visibility {
          margin: 0 0 20px;
          padding: 16px 18px;
          border: 1px solid var(--theme-elevation-150);
          border-radius: 8px;
          background: var(--theme-elevation-50);
        }
        .gh-ns-visibility__header {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .gh-ns-visibility__title {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: var(--theme-text);
          line-height: 1.3;
        }
        .gh-ns-visibility__subtitle {
          margin: 4px 0 0;
          font-size: 12px;
          color: var(--theme-elevation-600);
          line-height: 1.4;
        }
        .gh-ns-visibility__meta {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .gh-ns-visibility__saving,
        .gh-ns-visibility__saved {
          font-size: 12px;
          color: var(--theme-elevation-600);
        }
        .gh-ns-visibility__saved {
          color: var(--gh-success-text, #86efac);
        }
        .gh-ns-visibility__badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .gh-ns-visibility__badge.is-live {
          background: var(--gh-success-bg, #1f3a2e);
          border: 1px solid var(--gh-success-border, #2f6b4f);
          color: var(--gh-success-text, #a7f3d0);
        }
        .gh-ns-visibility__badge.is-hidden {
          background: var(--gh-danger-bg, #3a2323);
          border: 1px solid var(--gh-danger-border, #6b3434);
          color: var(--gh-danger-text, #fecaca);
        }
        .gh-ns-visibility__grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        .gh-ns-visibility__item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          border: 1px solid var(--theme-elevation-200);
          border-radius: 6px;
          background: var(--theme-elevation-100);
          transition: opacity 0.15s ease;
        }
        .gh-ns-visibility__item.is-dimmed {
          opacity: 0.5;
        }
        .gh-ns-visibility__item-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        .gh-ns-visibility__item-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--theme-text);
        }
        .gh-ns-visibility__item-desc {
          font-size: 11.5px;
          color: var(--theme-elevation-600);
          line-height: 1.35;
        }
        .gh-ns-switch {
          position: relative;
          flex: 0 0 auto;
          width: 42px;
          height: 24px;
          padding: 0;
          border: 1px solid var(--theme-elevation-300);
          border-radius: 999px;
          background: var(--theme-elevation-200);
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease;
        }
        .gh-ns-switch:disabled {
          cursor: not-allowed;
        }
        .gh-ns-switch.is-on {
          background: #6f52bf;
          border-color: #8b70d6;
        }
        .gh-ns-switch__thumb {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 18px;
          height: 18px;
          border-radius: 999px;
          background: #ffffff;
          transition: transform 0.15s ease;
        }
        .gh-ns-switch.is-on .gh-ns-switch__thumb {
          transform: translateX(18px);
        }
        .gh-ns-visibility__notice {
          margin: 12px 0 0;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid var(--gh-warning-border, #6b5324);
          background: var(--gh-warning-bg, #332814);
          color: var(--gh-warning-text, #fde68a);
          font-size: 12px;
          line-height: 1.4;
        }
        .gh-ns-visibility__error {
          margin: 10px 0 0;
          font-size: 12px;
          color: var(--gh-danger-text, #fca5a5);
        }
        @media (max-width: 900px) {
          .gh-ns-visibility__grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
};

export default NewsAndSupportVisibilityPanel;
