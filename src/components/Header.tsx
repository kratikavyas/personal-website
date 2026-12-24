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
          if (isMail) {
            const emailAddress = href.replace(/^mailto:/i, "");
            return (
              <span key={item.label} className="relative inline-flex group">
                <a
                  href={href}
                  aria-describedby="email-tooltip"
                  className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--accent)] focus-visible:text-[var(--accent)] focus:outline-none underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--accent)] focus-visible:decoration-[var(--accent)] transition-colors duration-100"
                >
                  {item.label}
                </a>
                <span
                  id="email-tooltip"
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-20 whitespace-nowrap rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11.5px] text-[var(--text)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-100"
                >
                  {emailAddress}
                </span>
              </span>
            );
          }

          return (
            <a
              key={item.label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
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
