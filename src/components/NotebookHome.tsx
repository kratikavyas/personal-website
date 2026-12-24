"use client";

import Link from "next/link";
import { useState } from "react";
import type { FolderMeta, NoteSummary, SiteConfig } from "@/lib/types";
import { ChevronRightIcon, FolderIcon, NoteIcon, SearchIcon } from "./Icons";

interface NotebookHomeProps {
  intro: SiteConfig["intro"];
  folders: FolderMeta[];
  notes: NoteSummary[];
}

export function NotebookHome({ intro, folders, notes }: NotebookHomeProps) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const matchingNotes = trimmed
    ? notes.filter(
        (note) =>
          note.searchText.includes(trimmed) ||
          note.folderLabel.toLowerCase().includes(trimmed),
      )
    : [];

  return (
    <div className="flex-1 flex flex-col justify-between gap-12">
      <div className="space-y-8">
        <section aria-label="Introduction" className="space-y-2.5 text-left">
        {intro.greeting ? (
          <p className="text-[13px] tracking-[0.01em] text-[var(--text-muted)]">
            {intro.greeting}
          </p>
        ) : null}
        <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
          {intro.title}
        </h1>
        {intro.body ? (
          <p className="text-[15.5px] leading-[1.6] text-[var(--text)]">
            {intro.body}
          </p>
        ) : null}
        {intro.subtext ? (
          <p className="text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
            {intro.subtext}
          </p>
        ) : null}
      </section>

      <section aria-label="Search notes">
        <div className="relative">
          <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search across all folders"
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
      </section>

      {trimmed ? (
        <section aria-label="Search results">
          <div className="flex items-center justify-between mb-2 px-1">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
              Results
            </h2>
            <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
              {matchingNotes.length}
            </span>
          </div>

          {matchingNotes.length === 0 ? (
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-[14px] text-[var(--text-muted)]">
              No matching notes.
            </div>
          ) : (
            <ul className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)] overflow-hidden">
              {matchingNotes.map((note) => (
                <li key={`${note.folder}-${note.slug}`}>
                  <Link
                    href={note.href || `/${note.folder}/${note.slug}`}
                    className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-[var(--surface-hover)] transition-colors duration-100"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <NoteIcon className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent-folder)]" />
                      <div className="min-w-0">
                        <div className="text-[15px] font-medium text-[var(--text)] truncate">
                          {note.title}
                        </div>
                        {note.preview ? (
                          <p className="text-[13px] text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                            {note.preview}
                          </p>
                        ) : null}
                        <div className="text-[12px] text-[var(--text-muted)] mt-0.5">
                          {note.folderLabel}
                          {note.meta ? ` · ${note.meta}` : ""}
                        </div>
                      </div>
                    </div>
                    <ChevronRightIcon className="w-4 h-4 mt-1 shrink-0 text-[var(--text-muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section aria-label="Folders">
          <h2 className="text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)] mb-2 px-1">
            Folders
          </h2>

          <ul className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            {folders.map((folder, index) => (
              <li key={folder.id}>
                <Link
                  href={`/${folder.id}`}
                  className="group flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--surface-hover)] transition-colors duration-100 relative"
                >
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-11 right-0 h-px bg-[var(--border)]"
                    />
                  ) : null}

                  <div className="flex items-center gap-3 min-w-0">
                    <FolderIcon className="w-[19px] h-[19px] shrink-0 text-[var(--accent-folder)]" />
                    <span className="text-[15px] font-normal text-[var(--text)] truncate">
                      {folder.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[14px] text-[var(--text-muted)] tabular-nums">
                      {folder.count}
                    </span>
                    <ChevronRightIcon className="w-4 h-4 text-[var(--text-muted)]" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>

      <div className="pt-4 flex flex-col items-center gap-3">
        <Link
          href="/open-me"
          className="group inline-flex items-center gap-1.5 text-[15px] text-[var(--text-secondary)] hover:text-[var(--text)] hover:-translate-y-0.5 transition-all duration-150 ease-out"
        >
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-150 ease-out group-hover:-rotate-6 group-hover:scale-110"
          >
            💌
          </span>
          <span>but wait, there&apos;s more</span>
        </Link>
        <footer className="text-center text-[12px] tracking-[0.04em] text-[var(--text-muted)]">
          STAY HYDRATED 🍸
        </footer>
      </div>
    </div>
  );
}
