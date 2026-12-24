import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeftIcon } from "@/components/Icons";
import {
  OpenMeLockScreen,
  OpenMeLogoutButton,
} from "@/components/OpenMeClient";
import { getSiteConfig } from "@/lib/content";
import { isCornerAuthenticated } from "@/lib/corner-auth";
import { getPrivateCornerContent } from "@/lib/private-corner";

export const metadata: Metadata = {
  title: "open me",
  robots: {
    index: false,
    follow: false,
  },
};

function getSocialUrl(
  links: { label: string; url: string }[],
  targetLabel: string,
  fallback: string,
): string {
  const found = links.find(
    (item) => item.label.toLowerCase() === targetLabel.toLowerCase(),
  );
  return found?.url?.trim() || fallback;
}

async function ProtectedCornerGate() {
  const authenticated = await isCornerAuthenticated();

  if (!authenticated) {
    const site = getSiteConfig();
    const twitterUrl = getSocialUrl(
      site.socialLinks,
      "X",
      "https://x.com/kratika1324",
    );
    const emailUrl = getSocialUrl(
      site.socialLinks,
      "Email",
      "mailto:kratikavyas08@gmail.com",
    );
    const calUrl = getSocialUrl(
      site.socialLinks,
      "Cal",
      "https://cal.com/kratika-vyas-vyhoz8/15min",
    );

    return (
      <OpenMeLockScreen
        twitterUrl={twitterUrl}
        emailUrl={emailUrl}
        calUrl={calUrl}
      />
    );
  }

  const privateContent = getPrivateCornerContent();

  return (
    <div className="space-y-7 animate-note-enter">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Folders</span>
        </Link>

        <OpenMeLogoutButton />
      </div>

      <article className="space-y-4">
        <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
          {privateContent.greeting}
        </h1>
        <div className="space-y-2.5 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
          {privateContent.lines.map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      </article>
    </div>
  );
}

export default function OpenMePage() {
  return (
    <Suspense
      fallback={
        <div className="py-6 text-[14px] text-[var(--text-muted)]">
          Opening...
        </div>
      }
    >
      <ProtectedCornerGate />
    </Suspense>
  );
}
