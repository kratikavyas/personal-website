import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FolderView } from "@/components/FolderView";
import {
  ReadingFolderView,
  WatchlistFolderView,
} from "@/components/VisitorChecklistView";
import { WritingFolderView } from "@/components/WritingFolderView";
import {
  FOLDER_ORDER,
  getFolderConfig,
  getFolderNoteSummaries,
  getReadingEntries,
  getWatchlistEntries,
  isValidFolder,
} from "@/lib/content";

export function generateStaticParams() {
  return FOLDER_ORDER.map((folder) => ({ folder: folder.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ folder: string }>;
}): Promise<Metadata> {
  const { folder } = await params;
  if (!isValidFolder(folder)) {
    return { title: "Not found" };
  }
  const config = getFolderConfig(folder);
  return {
    title: config.label,
  };
}

export default async function FolderPage({
  params,
}: {
  params: Promise<{ folder: string }>;
}) {
  const { folder } = await params;

  if (!isValidFolder(folder)) {
    notFound();
  }

  if (folder === "writing") {
    const notes = getFolderNoteSummaries("writing");
    return <WritingFolderView notes={notes} />;
  }

  if (folder === "reading") {
    const books = getReadingEntries();
    return <ReadingFolderView books={books} />;
  }

  if (folder === "watchlist") {
    const films = getWatchlistEntries();
    return <WatchlistFolderView films={films} />;
  }

  const config = getFolderConfig(folder);
  const notes = getFolderNoteSummaries(folder);

  return (
    <FolderView
      folderId={folder}
      folderLabel={config.label}
      emptyText={config.emptyText}
      notes={notes}
    />
  );
}
