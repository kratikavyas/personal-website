"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronLeftIcon } from "./Icons";

interface OpenMeLockScreenProps {
  twitterUrl: string;
  emailUrl: string;
}

export function OpenMeLockScreen({
  twitterUrl,
  emailUrl,
}: OpenMeLockScreenProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (!password.trim()) {
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/open-me/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(
          data.error ||
            "Hmm, not quite. 🫣\nLooks like you'll have to ask me for the password. There's no other way around it, haha.",
        );
        setSubmitting(false);
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8 animate-note-enter">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity duration-100 -ml-1"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Folders</span>
        </Link>

        <div className="mt-4 space-y-2.5">
          <h1 className="text-[23px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            Well, hello there, you curious mind. Caught you snooping? 🫧
          </h1>
          <div className="space-y-1 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
            <p>You found a little corner of my internet.</p>
            <p>
              Some things feel a little too personal for the entire internet,
              but I&apos;m happy to share them with the right people.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="enter the little secret"
            aria-label="Password"
            autoComplete="current-password"
            disabled={submitting}
            className="flex-1 rounded-[10px] border border-[var(--border)] bg-[var(--input-bg)] px-3.5 py-2.5 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--text)] transition-colors duration-100"
          />
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="rounded-[10px] bg-[var(--btn-bg)] px-5 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-[var(--btn-text)] hover:opacity-90 hover:scale-[1.015] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:opacity-60 transition-all duration-150 ease-out cursor-pointer shrink-0"
          >
            {submitting ? "Checking..." : "Let me in ✨"}
          </button>
        </div>

        {error ? (
          <p
            role="alert"
            className="whitespace-pre-line text-[13.5px] leading-[1.55] text-[var(--text-secondary)] px-0.5"
          >
            {error}
          </p>
        ) : null}
      </form>

      <section aria-label="A note from Kratika" className="pt-2 pb-4">
        <div className="pl-2 space-y-1.5 mb-6">
          <p className="font-handwritten text-[15px] text-[var(--text-muted)]">
            what&apos;s inside 👀
          </p>
          <div aria-hidden="true" className="flex flex-col items-start gap-1.5 pl-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cloud-bg)]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--cloud-bg)] ml-2" />
          </div>
        </div>

        <div className="relative max-w-[540px] px-1 sm:px-2 py-2">
          {/* Organic monochromatic cloud puffs */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 inset-y-2 rounded-[36px] bg-[var(--cloud-bg)]" />
            <div className="absolute -top-3 left-7 w-24 h-14 rounded-full bg-[var(--cloud-bg)]" />
            <div className="absolute -top-5 left-24 w-32 h-16 rounded-full bg-[var(--cloud-bg)]" />
            <div className="absolute -top-3 right-12 w-28 h-14 rounded-full bg-[var(--cloud-bg)]" />
            <div className="absolute -bottom-3 left-10 w-28 h-12 rounded-full bg-[var(--cloud-bg)]" />
            <div className="absolute -bottom-4 left-36 w-32 h-14 rounded-full bg-[var(--cloud-bg)]" />
            <div className="absolute -bottom-2.5 right-10 w-24 h-12 rounded-full bg-[var(--cloud-bg)]" />
          </div>

          <div className="relative z-10 px-5 py-5 sm:px-7 sm:py-6 text-[14.5px] leading-[1.65] text-[var(--cloud-text)] space-y-3">
            <p>I know you don&apos;t have the password, haha 🧚🏻</p>

            <p>
              You can text me on{" "}
              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline decoration-current/45 underline-offset-4 hover:opacity-70 transition-opacity duration-100"
              >
                Twitter
              </a>{" "}
              or send me an{" "}
              <a
                href={emailUrl}
                className="font-medium underline decoration-current/45 underline-offset-4 hover:opacity-70 transition-opacity duration-100"
              >
                email
              </a>{" "}
              for the password.
            </p>

            <p>
              &amp; if you&apos;re curious, there&apos;s a little more of me on
              the other side: pictures, more about my residencies, random
              thoughts, and tiny life updates I don&apos;t usually share online.
            </p>

            <p>A fun little experiment I thought of, haha.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function OpenMeLogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/open-me/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loggingOut}
      className="text-[13px] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors duration-100 cursor-pointer disabled:opacity-50"
    >
      {loggingOut ? "Locking..." : "Lock"}
    </button>
  );
}
