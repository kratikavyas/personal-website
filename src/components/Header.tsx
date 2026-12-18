import Link from "next/link";
import type { SiteConfig } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

function formatLinkHref(label: string, url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (
    label.toLowerCase() === "email" &&
    !trimmed.startsWith("mailto:") &&
    !trimmed.startsWith("http")
  ) {
    return `mailto:${trimmed}`;
  }
  return trimmed;
}

export function Header({ site }: { site: SiteConfig }) {
  return (
    <header className="pb-5 mb-7 border-b border-[var(--border)]">
      <div className="flex items-baseline justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-baseline gap-2 group focus:outline-none"
        >
          <span className="text-[19px] font-semibold tracking-[-0.015em] text-[var(--text)] group-hover:text-[var(--accent)] transition-colors duration-100">
            {site.name}
          </span>
          {site.subtitle ? (
            <span className="text-[13px] text-[var(--text-muted)] font-normal">
              {site.subtitle}
            </span>
          ) : null}
        </Link>

        <ThemeToggle />
      </div>

      <nav aria-label="Social links" className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {site.socialLinks.map((item) => {
          const href = formatLinkHref(item.label, item.url);
          if (!href) {
            return (
              <span
                key={item.label}
                aria-disabled="true"
                title="Add your email address in content/site.json"
                className="text-[13px] text-[var(--text-muted)] cursor-default"
              >
                {item.label}
              </span>
            );
          }

          const isMail = href.startsWith("mailto:");
          return (
            <a
              key={item.label}
              href={href}
              target={isMail ? undefined : "_blank"}
              rel={isMail ? undefined : "noopener noreferrer"}
              className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--accent)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors duration-100"
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
