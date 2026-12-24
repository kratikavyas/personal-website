import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MarkdownBody,
  NoteBackNav,
  NoteLinks,
  NoteSection,
  PhotoGallery,
} from "@/components/NoteComponents";
import { XPostEmbeds } from "@/components/XPostEmbed";
import {
  getAllFolderSlugPairs,
  getExperienceBySlug,
  getFolderConfig,
  getProjectBySlug,
  getResidencyBySlug,
  getWritingBySlug,
  isValidFolder,
} from "@/lib/content";
import type { LinkItem } from "@/lib/types";

export function generateStaticParams() {
  return getAllFolderSlugPairs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ folder: string; slug: string }>;
}): Promise<Metadata> {
  const { folder, slug } = await params;
  if (!isValidFolder(folder)) return { title: "Not found" };

  let title = "";
  switch (folder) {
    case "projects":
      title = getProjectBySlug(slug)?.name || "";
      break;
    case "residencies":
      title = getResidencyBySlug(slug)?.name || "";
      break;
    case "experience": {
      const exp = getExperienceBySlug(slug);
      title = exp ? exp.organisation : "";
      break;
    }
    case "writing":
      title = getWritingBySlug(slug)?.title || "";
      break;
  }

  return { title: title || getFolderConfig(folder).label };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ folder: string; slug: string }>;
}) {
  const { folder, slug } = await params;
  if (!isValidFolder(folder)) {
    notFound();
  }

  const folderConfig = getFolderConfig(folder);

  if (folder === "projects") {
    const project = getProjectBySlug(slug);
    if (!project) notFound();

    const links: LinkItem[] = [];
    if (project.website) links.push({ label: "Website", url: project.website });
    if (project.github) links.push({ label: "GitHub", url: project.github });
    if (project.links) links.push(...project.links);

    const hasBody = Boolean(
      project.detailedDescription ||
        (project.technologies && project.technologies.length > 0) ||
        (project.photos && project.photos.length > 0) ||
        project.notes,
    );

    return (
      <article className="space-y-7">
        <NoteBackNav folderId="projects" folderLabel={folderConfig.label} />

        <header
          className={
            hasBody
              ? "space-y-2 pb-5 border-b border-[var(--border)]"
              : "space-y-2"
          }
        >
          <div className="text-[12.5px] text-[var(--text-muted)]">
            {folderConfig.label}
            {project.date ? ` · ${project.date}` : ""}
          </div>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            {project.name}
          </h1>
          {project.shortDescription ? (
            <p className="text-[15.5px] leading-[1.6] text-[var(--text-secondary)]">
              {project.shortDescription}
            </p>
          ) : null}
          {links.length > 0 ? (
            <div className="pt-2">
              <NoteLinks links={links} />
            </div>
          ) : null}
        </header>

        {project.detailedDescription ? (
          <NoteSection title="About">
            <MarkdownBody content={project.detailedDescription} />
          </NoteSection>
        ) : null}

        {project.technologies && project.technologies.length > 0 ? (
          <NoteSection title="Technologies">
            <p className="text-[14.5px] text-[var(--text-secondary)]">
              {project.technologies.join(" · ")}
            </p>
          </NoteSection>
        ) : null}

        <PhotoGallery photos={project.photos} />

        {project.notes ? (
          <NoteSection title="Notes">
            <MarkdownBody content={project.notes} />
          </NoteSection>
        ) : null}
      </article>
    );
  }

  if (folder === "residencies") {
    const residency = getResidencyBySlug(slug);
    if (!residency) notFound();

    const metaParts = [
      folderConfig.label,
      residency.location,
      residency.date || residency.subtext,
      residency.organisation,
    ].filter(Boolean);

    const peopleList = Array.isArray(residency.peopleMet)
      ? residency.peopleMet
      : [];

    const hasDetails = Boolean(
      (residency.details && residency.details.length > 0) ||
        residency.detailsNote,
    );

    const hasBody = Boolean(
      residency.description ||
        hasDetails ||
        residency.workedOn ||
        peopleList.length > 0 ||
        (residency.embeddedPosts && residency.embeddedPosts.length > 0) ||
        (residency.photos && residency.photos.length > 0) ||
        residency.notes,
    );

    return (
      <article className="space-y-7">
        <NoteBackNav folderId="residencies" folderLabel={folderConfig.label} />

        <header
          className={
            hasBody
              ? "space-y-2 pb-5 border-b border-[var(--border)]"
              : "space-y-2"
          }
        >
          <div className="text-[12.5px] text-[var(--text-muted)]">
            {metaParts.join(" · ")}
          </div>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            {residency.name}
          </h1>
          {residency.links && residency.links.length > 0 ? (
            <div className="pt-2">
              <NoteLinks links={residency.links} />
            </div>
          ) : null}
        </header>

        {residency.description ? (
          <MarkdownBody content={residency.description} />
        ) : null}

        {hasDetails ? (
          <NoteSection title={residency.detailsTitle || "Details"}>
            <div className="space-y-3 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              {residency.details && residency.details.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1">
                  {residency.details.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : null}
              {residency.detailsNote ? <p>{residency.detailsNote}</p> : null}
            </div>
          </NoteSection>
        ) : null}

        {residency.workedOn ? (
          <NoteSection title="What I worked on">
            <MarkdownBody content={residency.workedOn} />
          </NoteSection>
        ) : null}

        {peopleList.length > 0 ? (
          <NoteSection title="People I met">
            <p className="text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
              {peopleList.join(", ")}
            </p>
          </NoteSection>
        ) : null}

        {residency.embeddedPosts && residency.embeddedPosts.length > 0 ? (
          <XPostEmbeds urls={residency.embeddedPosts} />
        ) : null}

        <PhotoGallery photos={residency.photos} />

        {residency.notes ? (
          <NoteSection title="Notes">
            <MarkdownBody content={residency.notes} />
          </NoteSection>
        ) : null}
      </article>
    );
  }

  if (folder === "experience") {
    const exp = getExperienceBySlug(slug);
    if (!exp) notFound();

    const metaParts = [folderConfig.label, exp.type, exp.date].filter(Boolean);
    const hasPhotos = Boolean(exp.photos && exp.photos.length > 0);
    const hasBody = Boolean(
      exp.description ||
        exp.personalNote ||
        (exp.responsibilities && exp.responsibilities.length > 0) ||
        hasPhotos ||
        exp.imageSlot ||
        exp.notes,
    );

    return (
      <article className="space-y-7">
        <NoteBackNav folderId="experience" folderLabel={folderConfig.label} />

        <header
          className={
            hasBody
              ? "space-y-1.5 pb-5 border-b border-[var(--border)]"
              : "space-y-1.5"
          }
        >
          <div className="text-[12.5px] text-[var(--text-muted)]">
            {metaParts.join(" · ")}
          </div>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            {exp.organisation}
          </h1>
          {exp.role ? (
            <p className="text-[15.5px] text-[var(--text-secondary)]">
              {exp.role}
            </p>
          ) : null}
          {exp.links && exp.links.length > 0 ? (
            <div className="pt-2">
              <NoteLinks links={exp.links} />
            </div>
          ) : null}
        </header>

        {exp.description ? <MarkdownBody content={exp.description} /> : null}

        {exp.personalNote ? (
          <div className="pl-3.5 border-l-2 border-[var(--accent-folder)]">
            <MarkdownBody content={exp.personalNote} />
          </div>
        ) : null}

        {exp.responsibilities && exp.responsibilities.length > 0 ? (
          <NoteSection title="Responsibilities">
            <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.6] text-[var(--text)]">
              {exp.responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </NoteSection>
        ) : null}

        <PhotoGallery photos={exp.photos} />

        {!hasPhotos && exp.imageSlot ? (
          <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-center">
            <p className="text-[13.5px] text-[var(--text-muted)]">
              {exp.imageSlot.label}
            </p>
          </div>
        ) : null}

        {exp.notes ? (
          <NoteSection title="Notes">
            <MarkdownBody content={exp.notes} />
          </NoteSection>
        ) : null}
      </article>
    );
  }

  if (folder === "writing") {
    const entry = getWritingBySlug(slug);
    if (!entry) notFound();

    return (
      <article className="space-y-7">
        <NoteBackNav folderId="writing" folderLabel={folderConfig.label} />

        <header className="space-y-2 pb-5 border-b border-[var(--border)]">
          {entry.date ? (
            <div className="text-[12.5px] text-[var(--text-muted)]">
              {entry.date}
            </div>
          ) : null}
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            {entry.title}
          </h1>
          {entry.summary ? (
            <p className="text-[15.5px] leading-[1.6] text-[var(--text-secondary)]">
              {entry.summary}
            </p>
          ) : null}
        </header>

        <MarkdownBody content={entry.content} />

        <PhotoGallery photos={entry.photos} />
      </article>
    );
  }

  notFound();
}
