"use client";

import Link from "next/link";
import { useState } from "react";
import type { FolderId, NoteSummary } from "@/lib/types";
import { ChevronLeftIcon, ChevronRightIcon, FolderIcon, SearchIcon } from "./Icons";

interface FolderViewProps {
  folderId: FolderId;
  folderLabel: string;
  emptyText: string;
  notes: NoteSummary[];
}

export function FolderView({
  folderId,
  folderLabel,
  emptyText,
  notes,
}: FolderViewProps) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const filtered = trimmed
    ? notes.filter((note) => note.searchText.includes(trimmed))
    : notes;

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
              {folderLabel}
            </h1>
          </div>
          <span className="text-[13px] text-[var(--text-muted)] tabular-nums">
            {notes.length === 1 ? "1 note" : `${notes.length} notes`}
          </span>
        </div>
      </div>

      {notes.length > 0 ? (
        <div className="relative">
          <SearchIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search in ${folderLabel}`}
            aria-label={`Search notes in ${folderLabel}`}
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

      {notes.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-10 text-center">
          <p className="text-[14.5px] text-[var(--text-muted)]">{emptyText}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center">
          <p className="text-[14px] text-[var(--text-muted)]">No matching notes.</p>
        </div>
      ) : (
        <ul className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          {filtered.map((note, index) => (
            <li key={note.slug}>
              <Link
                href={`/${folderId}/${note.slug}`}
                className="flex items-start justify-between gap-3 px-4 py-3.5 hover:bg-[var(--surface-hover)] transition-colors duration-100 relative"
              >
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-4 right-0 h-px bg-[var(--border)]"
                  />
                ) : null}

                <div className="min-w-0 flex-1">
                  <div className="text-[15.5px] font-medium text-[var(--text)] leading-[1.35]">
                    {note.title}
                    {note.sticker ? (
                      <span
                        aria-hidden="true"
                        className="ml-1.5 text-[14px] font-normal align-baseline"
                      >
                        {note.sticker}
                      </span>
                    ) : null}
                  </div>

                  {note.preview ? (
                    <p className="mt-1 text-[13.5px] text-[var(--text-secondary)] line-clamp-2 leading-[1.45]">
                      {note.preview}
                    </p>
                  ) : null}

                  {note.meta ? (
                    <div className="mt-1 text-[12px] text-[var(--text-muted)]">
                      {note.meta}
                    </div>
                  ) : null}
                </div>

                <ChevronRightIcon className="w-4 h-4 mt-1 shrink-0 text-[var(--text-muted)]" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
