import { Marked } from "marked";

const renderer = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    link({ href, title, text }) {
      const safeHref = href || "#";
      const isExternal = /^https?:\/\//i.test(safeHref);
      const titleAttr = title ? ` title="${title.replace(/"/g, "&quot;")}"` : "";
      const targetAttr = isExternal
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
      return `<a href="${safeHref}"${titleAttr}${targetAttr}>${text}</a>`;
    },
  },
});

export function renderMarkdown(source: string): string {
  if (!source || !source.trim()) {
    return "";
  }
  return renderer.parse(source, { async: false }) as string;
}
