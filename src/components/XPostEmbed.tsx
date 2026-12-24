"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface TwttrWidgets {
  createTweet: (
    tweetId: string,
    targetEl: HTMLElement,
    options?: Record<string, unknown>,
  ) => Promise<HTMLElement | undefined>;
}

interface TwttrGlobal {
  _e?: Array<(twttr: { widgets: TwttrWidgets }) => void>;
  widgets?: TwttrWidgets;
  ready?: (cb: (twttr: { widgets: TwttrWidgets }) => void) => void;
}

declare global {
  interface Window {
    twttr?: TwttrGlobal;
  }
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("kt-theme-change", callback);
  return () => window.removeEventListener("kt-theme-change", callback);
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

let widgetsPromise: Promise<TwttrWidgets | null> | null = null;

function loadTwitterWidgets(): Promise<TwttrWidgets | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.twttr?.widgets) {
    return Promise.resolve(window.twttr.widgets);
  }
  if (widgetsPromise) return widgetsPromise;

  widgetsPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (widgets: TwttrWidgets | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(widgets);
    };

    const timeout = window.setTimeout(() => finish(null), 8000);

    const t: TwttrGlobal = window.twttr || {};
    if (!t.ready) {
      t._e = t._e || [];
      t.ready = (cb) => {
        t._e!.push(cb);
      };
    }
    window.twttr = t;

    t.ready((twttrInstance) => {
      finish(twttrInstance?.widgets ?? window.twttr?.widgets ?? null);
    });

    const existing = document.getElementById("twitter-wjs");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "twitter-wjs";
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.charset = "utf-8";
      script.onerror = () => finish(null);
      document.head.appendChild(script);
    }
  });

  return widgetsPromise;
}

function extractTweetId(url: string): string | null {
  const match = url.match(/\/status\/(\d+)/);
  return match ? match[1] : null;
}

function SingleXPost({ url, theme }: { url: string; theme: "light" | "dark" }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [embedLoaded, setEmbedLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const tweetId = extractTweetId(url);
    const el = containerRef.current;

    if (!tweetId || !el) {
      return;
    }

    el.innerHTML = "";

    loadTwitterWidgets().then((widgets) => {
      if (cancelled || !widgets || !el) return;
      widgets
        .createTweet(tweetId, el, {
          theme,
          dnt: true,
        })
        .then((renderedEl) => {
          if (cancelled) return;
          setEmbedLoaded(Boolean(renderedEl));
        })
        .catch(() => {
          if (!cancelled) setEmbedLoaded(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [url, theme]);

  return (
    <div>
      <div ref={containerRef} className="w-full max-w-[550px]" />

      {!embedLoaded ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[14px] text-[var(--accent)] hover:opacity-80 underline decoration-[var(--border)] underline-offset-4 transition-opacity duration-100 break-all"
        >
          <span>{url}</span>
          <span aria-hidden="true" className="text-[12px] shrink-0">
            ↗
          </span>
        </a>
      ) : null}
    </div>
  );
}

export function XPostEmbeds({ urls }: { urls?: string[] }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  if (!urls || urls.length === 0) return null;

  const seenIds = new Set<string>();
  const uniqueUrls = urls.filter((url) => {
    const id = extractTweetId(url) || url;
    if (seenIds.has(id)) return false;
    seenIds.add(id);
    return true;
  });

  return (
    <section aria-label="Shared posts" className="space-y-4">
      {uniqueUrls.map((url) => (
        <SingleXPost key={url} url={url} theme={theme} />
      ))}
    </section>
  );
}
