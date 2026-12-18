import Link from "next/link";
import { ChevronLeftIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="space-y-4 py-6">
      <Link
        href="/"
        className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
      >
        <ChevronLeftIcon className="w-4 h-4" />
        <span>Folders</span>
      </Link>
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-8">
        <p className="text-[15px] text-[var(--text)] font-medium">Note not found</p>
        <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
          This folder or note doesn&apos;t exist yet.
        </p>
      </div>
    </div>
  );
}
