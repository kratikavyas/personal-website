export type FolderId =
  | "projects"
  | "residencies"
  | "experience"
  | "writing"
  | "reading"
  | "watchlist";

export interface PhotoItem {
  src: string;
  caption?: string;
  alt?: string;
}

export interface LinkItem {
  label: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  subtitle: string;
  intro: {
    greeting?: string;
    title: string;
    body: string;
    subtext?: string;
  };
  socialLinks: LinkItem[];
  meta: {
    title: string;
    description: string;
  };
}

export interface ProjectEntry {
  slug: string;
  name: string;
  shortDescription?: string;
  detailedDescription?: string;
  date?: string;
  website?: string;
  github?: string;
  technologies?: string[];
  links?: LinkItem[];
  photos?: PhotoItem[];
  notes?: string;
}

export interface ResidencyEntry {
  slug: string;
  name: string;
  sticker?: string;
  subtext?: string;
  organisation?: string;
  location?: string;
  date?: string;
  description?: string;
  detailsTitle?: string;
  details?: string[];
  detailsNote?: string;
  workedOn?: string;
  peopleMet?: string[] | string;
  links?: LinkItem[];
  embeddedPosts?: string[];
  photos?: PhotoItem[];
  notes?: string;
}

export interface ExperienceImageSlot {
  label: string;
  path?: string;
}

export interface ExperienceEntry {
  slug: string;
  organisation: string;
  role: string;
  type?: string;
  date?: string;
  description?: string;
  personalNote?: string;
  imageSlot?: ExperienceImageSlot | null;
  responsibilities?: string[];
  links?: LinkItem[];
  photos?: PhotoItem[];
  notes?: string;
}

export interface WritingEntry {
  slug: string;
  title: string;
  date?: string;
  summary?: string;
  published?: boolean;
  order?: number;
  photos?: PhotoItem[];
  content: string;
}

export interface ReadingEntry {
  slug: string;
  title: string;
  author?: string;
  status?: string;
  url?: string;
  date?: string;
  notes?: string;
  favoritePassages?: string[];
}

export interface WatchlistEntry {
  slug: string;
  title: string;
  rating?: number;
  note?: string;
}

export interface FolderMeta {
  id: FolderId;
  label: string;
  emptyText: string;
  count: number;
}

export interface NoteSummary {
  folder: FolderId;
  folderLabel: string;
  slug: string;
  href?: string;
  title: string;
  sticker?: string;
  preview: string;
  meta?: string;
  searchText: string;
}
