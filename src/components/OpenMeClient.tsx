"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim() || submitting) return;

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
        setError(data.error || "That's not the secret.");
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

        <div className="mt-4 space-y-2">
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text)]">
            hello, you. 🫧
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
            Some things feel a little too personal for the entire internet, but
            I&apos;m happy to share them with the right people.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="enter the little secret"
            aria-label="Password"
            autoComplete="current-password"
            disabled={submitting}
            className="flex-1 rounded-[9px] border border-[var(--border)] bg-[var(--input-bg)] px-3.5 py-2.5 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] transition-colors duration-100"
          />
          <button
            type="submit"
            disabled={submitting || !password.trim()}
            className="rounded-[9px] bg-[var(--btn-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--btn-text)] hover:opacity-90 disabled:opacity-50 transition-opacity duration-100 cursor-pointer shrink-0"
          >
            {submitting ? "Checking..." : "Let me in"}
          </button>
        </div>

        {error ? (
          <p role="alert" className="text-[13px] text-[var(--accent)] px-0.5">
            {error}
          </p>
        ) : null}
      </form>

      <section aria-label="A note from Kratika" className="pt-2 space-y-2">
        <p className="font-handwritten text-[14.5px] text-[var(--text-muted)] pl-1">
          a little note from me 💭
        </p>

        <div className="relative max-w-[540px] rounded-[20px] rounded-bl-[6px] bg-[var(--bubble-bg)] text-[var(--bubble-text)] px-4 py-3.5 sm:px-5 sm:py-4 text-[14.5px] leading-[1.6] space-y-2.5">
          <p>I know you don&apos;t have the password, haha.</p>

          <p>
            You can text me on{" "}
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--bubble-link)] underline decoration-current/40 underline-offset-4 hover:opacity-80 transition-opacity duration-100"
            >
              Twitter
            </a>{" "}
            or send me an{" "}
            <a
              href={emailUrl}
              className="text-[var(--bubble-link)] underline decoration-current/40 underline-offset-4 hover:opacity-80 transition-opacity duration-100"
            >
              email
            </a>{" "}
            for the password 🧚🏻
          </p>

          <p>
            &amp; if you&apos;re curious, there&apos;s a little more of me on
            the other side: pictures, more about my residencies, voice notes,
            random thoughts, and tiny life updates I don&apos;t usually share
            online.
          </p>

          <p>
            A slightly different version of me, I guess. A fun little experiment
            I thought of, haha.
          </p>

          <svg
            viewBox="0 0 14 16"
            aria-hidden="true"
            className="w-3.5 h-4 absolute -left-[6px] bottom-0 pointer-events-none"
          >
            <path
              d="M14 0C14 8.5 9 13.5 0.5 15.5C5.5 15.5 10.5 15.5 14 15.5V0Z"
              fill="var(--bubble-bg)"
            />
          </svg>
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
