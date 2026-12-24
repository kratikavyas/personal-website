import fs from "node:fs";
import path from "node:path";
import type {
  ExperienceEntry,
  FolderId,
  FolderMeta,
  LinkItem,
  NoteSummary,
  PhotoItem,
  ProjectEntry,
  ReadingEntry,
  ResidencyEntry,
  SiteConfig,
  WatchlistEntry,
  WritingEntry,
} from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

export const FOLDER_ORDER: { id: FolderId; label: string; emptyText: string }[] = [
  { id: "projects", label: "Projects", emptyText: "Nothing here yet." },
  { id: "residencies", label: "Residencies", emptyText: "Nothing here yet." },
  { id: "experience", label: "Experience", emptyText: "Nothing here yet." },
  { id: "writing", label: "Writing", emptyText: "Nothing here yet." },
  { id: "reading", label: "Reading", emptyText: "Nothing here yet." },
  {
    id: "watchlist",
    label: "Watchlist (movie recs)",
    emptyText: "Nothing here yet.",
  },
];

export function isValidFolder(value: string): value is FolderId {
  return FOLDER_ORDER.some((folder) => folder.id === value);
}

export function getFolderConfig(folderId: FolderId) {
  return FOLDER_ORDER.find((folder) => folder.id === folderId)!;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readJsonFile<T>(filename: string, fallback: T): T {
  const filePath = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as T;
}

function normalizePhotos(photos?: PhotoItem[]): PhotoItem[] {
  if (!Array.isArray(photos)) return [];
  return photos.filter(
    (photo) =>
      photo && typeof photo.src === "string" && photo.src.trim().length > 0,
  );
}

function normalizeLinks(links?: LinkItem[]): LinkItem[] {
  if (!Array.isArray(links)) return [];
  return links.filter(
    (link) =>
      link &&
      typeof link.label === "string" &&
      typeof link.url === "string" &&
      link.url.trim().length > 0,
  );
}

function normalizeStringArray(items?: string[] | string): string[] {
  if (Array.isArray(items)) {
    return items.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof items === "string" && items.trim()) {
    return items
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function getSiteConfig(): SiteConfig {
  return readJsonFile<SiteConfig>("site.json", {
    name: "Kratika",
    subtitle: "aka KT",
    intro: {
      title: "Hello world, I'm Kratika.",
      body: "A human being on the internet, building things and exploring the world.",
      subtext:
        "Interested in technology, design, building on the internet and meeting interesting people around the world.",
    },
    socialLinks: [],
    meta: {
      title: "Kratika (aka KT)",
      description: "A personal notebook on the internet.",
    },
  });
}

export function getProjects(): ProjectEntry[] {
  const items = readJsonFile<Partial<ProjectEntry>[]>("projects.json", []);
  return items.map((item, index) => {
    const name = item.name?.trim() || `Project ${index + 1}`;
    return {
      slug: item.slug?.trim() || slugify(name) || `project-${index + 1}`,
      name,
      shortDescription: item.shortDescription?.trim() || "",
      detailedDescription: item.detailedDescription?.trim() || "",
      date: item.date?.trim() || "",
      website: item.website?.trim() || "",
      github: item.github?.trim() || "",
      technologies: normalizeStringArray(item.technologies),
      links: normalizeLinks(item.links),
      photos: normalizePhotos(item.photos),
      notes: item.notes?.trim() || "",
    };
  });
}

export function getResidencies(): ResidencyEntry[] {
  const items = readJsonFile<Partial<ResidencyEntry>[]>(
    "residencies.json",
    [],
  );
  return items.map((item, index) => {
    const name = item.name?.trim() || `Residency ${index + 1}`;
    return {
      slug: item.slug?.trim() || slugify(name) || `residency-${index + 1}`,
      name,
      sticker: item.sticker?.trim() || "",
      subtext: item.subtext?.trim() || item.date?.trim() || "",
      organisation: item.organisation?.trim() || "",
      location: item.location?.trim() || "",
      date: item.date?.trim() || "",
      description: item.description?.trim() || "",
      detailsTitle: item.detailsTitle?.trim() || "",
      details: normalizeStringArray(item.details),
      detailsNote: item.detailsNote?.trim() || "",
      workedOn: item.workedOn?.trim() || "",
      peopleMet: normalizeStringArray(item.peopleMet),
      links: normalizeLinks(item.links),
      embeddedPosts: normalizeStringArray(item.embeddedPosts),
      photos: normalizePhotos(item.photos),
      notes: item.notes?.trim() || "",
    };
  });
}

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
]);

function getPublicImageDirPhotos(
  relativeDir: string,
  defaultAlt: string,
): PhotoItem[] {
  const dirPath = path.join(process.cwd(), "public", "images", relativeDir);
  if (!fs.existsSync(dirPath)) return [];

  return fs
    .readdirSync(dirPath)
    .filter((file) => {
      if (file.startsWith(".")) return false;
      const ext = path.extname(file).toLowerCase();
      return IMAGE_EXTENSIONS.has(ext);
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => ({
      src: `/images/${relativeDir}/${encodeURIComponent(file)}`,
      alt: defaultAlt,
    }));
}

export function getExperiences(): ExperienceEntry[] {
  const items = readJsonFile<Partial<ExperienceEntry>[]>(
    "experience.json",
    [],
  );
  return items.map((item, index) => {
    const organisation =
      item.organisation?.trim() || `Experience ${index + 1}`;
    const slug =
      item.slug?.trim() || slugify(organisation) || `experience-${index + 1}`;

    const configuredPhotos = normalizePhotos(item.photos);
    const folderPhotos =
      slug === "mood-indigo-iit-bombay"
        ? getPublicImageDirPhotos("mood-indigo", `${organisation} photograph`)
        : [];
    const seenSrc = new Set(configuredPhotos.map((p) => p.src));
    const photos = [
      ...configuredPhotos,
      ...folderPhotos.filter((p) => !seenSrc.has(p.src)),
    ];

    return {
      slug,
      organisation,
      role: item.role?.trim() || "",
      type: item.type?.trim() || "",
      date: item.date?.trim() || "",
      description: item.description?.trim() || "",
      personalNote: item.personalNote?.trim() || "",
      imageSlot:
        item.imageSlot && item.imageSlot.label ? item.imageSlot : null,
      responsibilities: normalizeStringArray(item.responsibilities),
      links: normalizeLinks(item.links),
      photos,
      notes: item.notes?.trim() || "",
    };
  });
}

interface ParsedFrontmatter {
  data: Record<string, unknown>;
  content: string;
}

function parseFrontmatter(raw: string): ParsedFrontmatter {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: raw.trim() };
  }

  const [, frontmatterBlock, body] = match;
  const data: Record<string, unknown> = {};
  const lines = frontmatterBlock.split(/\r?\n/);

  let currentArrayKey: string | null = null;
  let currentObject: Record<string, string> | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (currentArrayKey && trimmed.startsWith("- ")) {
      const itemText = trimmed.slice(2).trim();
      const arr = (data[currentArrayKey] as unknown[]) ?? [];
      const colonIdx = itemText.indexOf(":");
      if (colonIdx > 0 && !itemText.startsWith("http")) {
        const k = itemText.slice(0, colonIdx).trim();
        const v = stripQuotes(itemText.slice(colonIdx + 1).trim());
        currentObject = { [k]: v };
        arr.push(currentObject);
      } else {
        currentObject = null;
        arr.push(stripQuotes(itemText));
      }
      data[currentArrayKey] = arr;
      continue;
    }

    if (
      currentArrayKey &&
      currentObject &&
      /^\s{2,}[a-zA-Z0-9_-]+:/.test(line)
    ) {
      const colonIdx = trimmed.indexOf(":");
      const k = trimmed.slice(0, colonIdx).trim();
      const v = stripQuotes(trimmed.slice(colonIdx + 1).trim());
      currentObject[k] = v;
      continue;
    }

    currentArrayKey = null;
    currentObject = null;

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue === "") {
      currentArrayKey = key;
      data[key] = [];
    } else if (rawValue === "true") {
      data[key] = true;
    } else if (rawValue === "false") {
      data[key] = false;
    } else if (/^-?\d+$/.test(rawValue)) {
      data[key] = Number(rawValue);
    } else {
      data[key] = stripQuotes(rawValue);
    }
  }

  return { data, content: body.trim() };
}

function stripQuotes(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function getWritingEntries(): WritingEntry[] {
  const writingDir = path.join(CONTENT_DIR, "writing");
  if (!fs.existsSync(writingDir)) {
    return [];
  }

  const files = fs
    .readdirSync(writingDir)
    .filter((file) => file.endsWith(".md") && !file.startsWith("."))
    .sort();

  const entries: WritingEntry[] = [];

  for (const filename of files) {
    const raw = fs.readFileSync(path.join(writingDir, filename), "utf8");
    const { data, content } = parseFrontmatter(raw);
    const published = data.published !== false;
    if (!published) continue;

    const fallbackTitle = filename
      .replace(/\.md$/i, "")
      .replace(/[-_]+/g, " ");
    const title =
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : fallbackTitle;
    const slug =
      typeof data.slug === "string" && data.slug.trim()
        ? data.slug.trim()
        : slugify(filename.replace(/\.md$/i, "")) || slugify(title);

    entries.push({
      slug,
      title,
      date: typeof data.date === "string" ? data.date.trim() : "",
      summary: typeof data.summary === "string" ? data.summary.trim() : "",
      published,
      order: typeof data.order === "number" ? data.order : undefined,
      photos: normalizePhotos(data.photos as PhotoItem[] | undefined),
      content,
    });
  }

  entries.sort((a, b) => {
    if (a.order !== undefined && b.order !== undefined)
      return a.order - b.order;
    if (a.order !== undefined) return -1;
    if (b.order !== undefined) return 1;
    return 0;
  });

  return entries;
}

function buildGoogleBooksUrl(title: string, author?: string): string {
  const query = [title, author].filter(Boolean).join(" ");
  return `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(query)}`;
}

export function getReadingEntries(): ReadingEntry[] {
  const items = readJsonFile<Partial<ReadingEntry>[]>("reading.json", []);
  return items.map((item, index) => {
    const title = item.title?.trim() || `Book ${index + 1}`;
    const author = item.author?.trim() || "";
    return {
      slug: item.slug?.trim() || slugify(title) || `book-${index + 1}`,
      title,
      author,
      status: item.status?.trim() || "",
      url: item.url?.trim() || buildGoogleBooksUrl(title, author),
      date: item.date?.trim() || "",
      notes: item.notes?.trim() || "",
      favoritePassages: normalizeStringArray(item.favoritePassages),
    };
  });
}

export function getWatchlistEntries(): WatchlistEntry[] {
  const items = readJsonFile<Partial<WatchlistEntry>[]>("watchlist.json", []);
  return items.map((item, index) => {
    const title = item.title?.trim() || `Film ${index + 1}`;
    return {
      slug: item.slug?.trim() || slugify(title) || `film-${index + 1}`,
      title,
      rating: typeof item.rating === "number" ? item.rating : undefined,
      note: item.note?.trim() || "",
    };
  });
}

export function getFolderNoteSummaries(folderId: FolderId): NoteSummary[] {
  switch (folderId) {
    case "projects":
      return getProjects().map((p) => ({
        folder: "projects",
        folderLabel: "Projects",
        slug: p.slug,
        title: p.name,
        preview: p.shortDescription || p.detailedDescription || "",
        meta: p.date || "",
        searchText: [
          p.name,
          p.shortDescription,
          p.detailedDescription,
          p.date,
          p.notes,
          ...(p.technologies || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }));

    case "residencies":
      return getResidencies().map((r) => ({
        folder: "residencies",
        folderLabel: "Residencies",
        slug: r.slug,
        title: r.name,
        sticker: r.sticker || "",
        preview: r.subtext || r.date || "",
        meta: "",
        searchText: [
          r.name,
          r.subtext,
          r.organisation,
          r.location,
          r.date,
          r.description,
          r.workedOn,
          r.detailsTitle,
          ...(r.details || []),
          r.detailsNote,
          r.notes,
          ...normalizeStringArray(r.peopleMet),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }));

    case "experience":
      return getExperiences().map((e) => ({
        folder: "experience",
        folderLabel: "Experience",
        slug: e.slug,
        title: e.organisation,
        preview: e.role,
        meta: [e.type, e.date].filter(Boolean).join(" · "),
        searchText: [
          e.organisation,
          e.role,
          e.type,
          e.date,
          e.description,
          e.personalNote,
          e.notes,
          ...(e.responsibilities || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }));

    case "writing":
      return getWritingEntries().map((w) => ({
        folder: "writing",
        folderLabel: "Writing",
        slug: w.slug,
        title: w.title,
        preview:
          w.summary ||
          w.content.replace(/[#*_`>\[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 140),
        meta: w.date || "",
        searchText: [w.title, w.date, w.summary, w.content]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }));

    case "reading":
      return getReadingEntries().map((b) => ({
        folder: "reading",
        folderLabel: "Reading",
        slug: b.slug,
        href: `/reading#${b.slug}`,
        title: b.title,
        preview: [b.author, b.status === "Currently reading" ? b.status : ""]
          .filter(Boolean)
          .join(" · "),
        meta: b.date || "",
        searchText: [
          b.title,
          b.author,
          b.status,
          b.date,
          b.notes,
          ...(b.favoritePassages || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      }));

    case "watchlist":
      return getWatchlistEntries().map((m) => ({
        folder: "watchlist",
        folderLabel: "Watchlist (movie recs)",
        slug: m.slug,
        href: `/watchlist#${m.slug}`,
        title: m.title,
        preview: m.rating ? "★".repeat(m.rating) : "",
        meta: "",
        searchText: [m.title, m.note].filter(Boolean).join(" ").toLowerCase(),
      }));
  }
}

export function getFoldersMeta(): FolderMeta[] {
  return FOLDER_ORDER.map((folder) => ({
    id: folder.id,
    label: folder.label,
    emptyText: folder.emptyText,
    count: getFolderNoteSummaries(folder.id).length,
  }));
}

export function getAllNoteSummaries(): NoteSummary[] {
  return FOLDER_ORDER.flatMap((folder) => getFolderNoteSummaries(folder.id));
}

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return getProjects().find((item) => item.slug === slug);
}

export function getResidencyBySlug(slug: string): ResidencyEntry | undefined {
  return getResidencies().find((item) => item.slug === slug);
}

export function getExperienceBySlug(slug: string): ExperienceEntry | undefined {
  return getExperiences().find((item) => item.slug === slug);
}

export function getWritingBySlug(slug: string): WritingEntry | undefined {
  return getWritingEntries().find((item) => item.slug === slug);
}

export function getReadingBySlug(slug: string): ReadingEntry | undefined {
  return getReadingEntries().find((item) => item.slug === slug);
}

export function getAllFolderSlugPairs(): { folder: FolderId; slug: string }[] {
  const noteFolders: FolderId[] = [
    "projects",
    "residencies",
    "experience",
    "writing",
  ];
  return noteFolders.flatMap((folder) =>
    getFolderNoteSummaries(folder).map((note) => ({
      folder,
      slug: note.slug,
    })),
  );
}
