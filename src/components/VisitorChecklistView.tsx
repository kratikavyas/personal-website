"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { ReadingEntry, WatchlistEntry } from "@/lib/types";
import { ChevronLeftIcon, FolderIcon, SearchIcon } from "./Icons";

const EMPTY_CHECKLIST: Record<string, boolean> = {};
const checklistCache = new Map<string, { raw: string | null; parsed: Record<string, boolean> }>();

function getChecklistSnapshot(storageKey: string): Record<string, boolean> {
  if (typeof window === "undefined") return EMPTY_CHECKLIST;
  try {
    const raw = localStorage.getItem(storageKey);
    const cached = checklistCache.get(storageKey);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    const parsed = raw ? (JSON.parse(raw) as Record<string, boolean>) : EMPTY_CHECKLIST;
    checklistCache.set(storageKey, { raw, parsed });
    return parsed;
  } catch {
    return EMPTY_CHECKLIST;
  }
}

function subscribeChecklist(storageKey: string, callback: () => void) {
  const eventName = `kt-checklist-${storageKey}`;
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey) callback();
  };
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function toggleChecklistItem(storageKey: string, slug: string) {
  const current = getChecklistSnapshot(storageKey);
  const next = { ...current, [slug]: !current[slug] };
  if (!next[slug]) {
    delete next[slug];
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // Ignore storage failures
  }
  window.dispatchEvent(new Event(`kt-checklist-${storageKey}`));
}

function clearChecklist(storageKey: string) {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage failures
  }
  window.dispatchEvent(new Event(`kt-checklist-${storageKey}`));
}

function ChecklistCheckbox({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`mt-0.5 w-[18px] h-[18px] rounded-full border shrink-0 inline-flex items-center justify-center transition-colors duration-100 cursor-pointer ${
        checked
          ? "bg-[var(--accent-folder)] border-[var(--accent-folder)] text-[#1c1c1e]"
          : "bg-transparent border-[var(--text-muted)]/50 hover:border-[var(--accent)]"
      }`}
    >
      {checked ? (
        <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3" aria-hidden="true">
          <path
            d="M3 7.2L5.8 10L11 4.2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </button>
  );
}

export function ReadingFolderView({ books }: { books: ReadingEntry[] }) {
  const storageKey = "kt-visitor-reading-v1";
  const [query, setQuery] = useState("");

  const checkedMap = useSyncExternalStore(
    (cb) => subscribeChecklist(storageKey, cb),
    () => getChecklistSnapshot(storageKey),
    () => EMPTY_CHECKLIST,
  );

  const trimmed = query.trim().toLowerCase();
  const filtered = trimmed
    ? books.filter((b) =>
        `${b.title} ${b.author || ""} ${b.status || ""}`
          .toLowerCase()
          .includes(trimmed),
      )
    : books;

  const tickedCount = books.filter((b) => checkedMap[b.slug]).length;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Folders</span>
        </Link>

        <div className="mt-3 flex items-baseline justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FolderIcon className="w-6 h-6 text-[var(--accent-folder)] shrink-0 translate-y-[2px]" />
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--text)]">
              Reading
            </h1>
          </div>
          <span className="text-[13px] text-[var(--text-muted)] tabular-nums">
            {books.length === 1 ? "1 book" : `${books.length} books`}
          </span>
        </div>

        <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
          Books I&apos;ve read and would recommend. Currently reading The Master
          and Margarita.
        </p>
      </div>

      {books.length > 0 ? (
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in Reading"
              aria-label="Search books in Reading"
              className="w-full rounded-[9px] bg-[var(--input-bg)] pl-9 pr-8 py-2 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] transition-colors duration-100"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] hover:text-[var(--text)] px-1 cursor-pointer"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {tickedCount > 0 ? (
        <div className="flex items-center justify-between px-1 text-[12.5px] text-[var(--text-muted)]">
          <span>
            You&apos;ve read {tickedCount} of {books.length}
          </span>
          <button
            type="button"
            onClick={() => clearChecklist(storageKey)}
            className="hover:text-[var(--text)] transition-colors duration-100 cursor-pointer"
          >
            Clear my ticks
          </button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center">
          <p className="text-[14px] text-[var(--text-muted)]">
            {books.length === 0 ? "Nothing here yet." : "No matching books."}
          </p>
        </div>
      ) : (
        <ul className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {filtered.map((book, index) => {
            const isChecked = Boolean(checkedMap[book.slug]);
            const isCurrent =
              book.status?.toLowerCase() === "currently reading";

            return (
              <li
                key={book.slug}
                id={book.slug}
                className="flex items-start justify-between gap-3 px-4 py-3.5 relative"
              >
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-11 right-0 h-px bg-[var(--border)]"
                  />
                ) : null}

                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <ChecklistCheckbox
                    checked={isChecked}
                    label={`Mark "${book.title}" as read`}
                    onToggle={() => toggleChecklistItem(storageKey, book.slug)}
                  />
                  <div className="min-w-0 flex-1">
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-baseline gap-1 text-[15px] font-medium text-[var(--text)] hover:text-[var(--accent)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors duration-100"
                    >
                      <span>{book.title}</span>
                      <span aria-hidden="true" className="text-[11.5px] text-[var(--text-muted)]">
                        ↗
                      </span>
                    </a>
                    {book.author ? (
                      <div className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                        {book.author}
                      </div>
                    ) : null}
                  </div>
                </div>

                {isCurrent ? (
                  <span className="text-[12px] text-[var(--accent)] shrink-0 mt-0.5">
                    Currently reading
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function WatchlistFolderView({ films }: { films: WatchlistEntry[] }) {
  const storageKey = "kt-visitor-watchlist-v1";
  const [query, setQuery] = useState("");

  const checkedMap = useSyncExternalStore(
    (cb) => subscribeChecklist(storageKey, cb),
    () => getChecklistSnapshot(storageKey),
    () => EMPTY_CHECKLIST,
  );

  const trimmed = query.trim().toLowerCase();
  const filtered = trimmed
    ? films.filter((f) =>
        `${f.title} ${f.note || ""}`.toLowerCase().includes(trimmed),
      )
    : films;

  const tickedCount = films.filter((f) => checkedMap[f.slug]).length;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Folders</span>
        </Link>

        <div className="mt-3 flex items-baseline justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FolderIcon className="w-6 h-6 text-[var(--accent-folder)] shrink-0 translate-y-[2px]" />
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--text)]">
              Watchlist (movie recs)
            </h1>
          </div>
          <span className="text-[13px] text-[var(--text-muted)] tabular-nums">
            {films.length === 1 ? "1 film" : `${films.length} films`}
          </span>
        </div>

        <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
          Films I&apos;ve watched and would recommend. Tick the ones you&apos;ve
          seen.
        </p>
      </div>

      {films.length > 0 ? (
        <div className="relative">
          <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in Watchlist"
            aria-label="Search films in Watchlist"
            className="w-full rounded-[9px] bg-[var(--input-bg)] pl-9 pr-8 py-2 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] transition-colors duration-100"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] hover:text-[var(--text)] px-1 cursor-pointer"
            >
              Clear
            </button>
          ) : null}
        </div>
      ) : null}

      {tickedCount > 0 ? (
        <div className="flex items-center justify-between px-1 text-[12.5px] text-[var(--text-muted)]">
          <span>
            You&apos;ve seen {tickedCount} of {films.length}
          </span>
          <button
            type="button"
            onClick={() => clearChecklist(storageKey)}
            className="hover:text-[var(--text)] transition-colors duration-100 cursor-pointer"
          >
            Clear my ticks
          </button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center">
          <p className="text-[14px] text-[var(--text-muted)]">
            {films.length === 0 ? "Nothing here yet." : "No matching films."}
          </p>
        </div>
      ) : (
        <ul className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {filtered.map((film, index) => {
            const isChecked = Boolean(checkedMap[film.slug]);

            return (
              <li
                key={film.slug}
                id={film.slug}
                className="flex items-start justify-between gap-3 px-4 py-3 relative"
              >
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-11 right-0 h-px bg-[var(--border)]"
                  />
                ) : null}

                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <ChecklistCheckbox
                    checked={isChecked}
                    label={`Mark "${film.title}" as watched`}
                    onToggle={() => toggleChecklistItem(storageKey, film.slug)}
                  />
                  <span className="text-[15px] text-[var(--text)] leading-[1.4]">
                    {film.title}
                  </span>
                </div>

                {film.rating ? (
                  <span
                    aria-label={`${film.rating} out of 5 stars`}
                    className="text-[12px] tracking-[0.06em] text-[var(--accent)] shrink-0 mt-0.5"
                  >
                    {"★".repeat(film.rating)}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
