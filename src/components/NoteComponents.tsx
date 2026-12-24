import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";
import type { FolderId, LinkItem } from "@/lib/types";
import { ChevronLeftIcon } from "./Icons";

export function NoteBackNav({
  folderId,
  folderLabel,
}: {
  folderId: FolderId;
  folderLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Link
        href={`/${folderId}`}
        className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
      >
        <ChevronLeftIcon className="w-4 h-4" />
        <span>{folderLabel}</span>
      </Link>

      <Link
        href="/"
        className="text-[13px] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors duration-100"
      >
        Folders
      </Link>
    </div>
  );
}

export function MarkdownBody({ content }: { content?: string }) {
  if (!content || !content.trim()) return null;
  const html = renderMarkdown(content);
  return (
    <div
      className="note-prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function NoteLinks({ links }: { links: LinkItem[] }) {
  if (!links.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {links.map((link) => (
        <a
          key={`${link.label}-${link.url}`}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 underline decoration-[var(--border)] underline-offset-4 transition-opacity duration-100"
        >
          <span>{link.label}</span>
          <span aria-hidden="true" className="text-[12px]">
            ↗
          </span>
        </a>
      ))}
    </div>
  );
}

export { PhotoGallery } from "./PhotoGallery";

export function NoteSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
        {title}
      </h2>
      {children}
    </section>
  );
}
