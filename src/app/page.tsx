import { NotebookHome } from "@/components/NotebookHome";
import {
  getAllNoteSummaries,
  getFoldersMeta,
  getSiteConfig,
} from "@/lib/content";

export default function HomePage() {
  const site = getSiteConfig();
  const folders = getFoldersMeta();
  const notes = getAllNoteSummaries();

  return <NotebookHome intro={site.intro} folders={folders} notes={notes} />;
}
