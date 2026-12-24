"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CloudNote } from "./CloudNote";
import { ChevronLeftIcon } from "./Icons";

interface OpenMeLockScreenProps {
  twitterUrl: string;
  emailUrl: string;
}

const INCORRECT_PASSWORD_MESSAGE =
  "Hmm, not quite. 🫣\nLooks like you'll have to ask me for the password. There's no other way around it 🎄";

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
        setError(data.error || INCORRECT_PASSWORD_MESSAGE);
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
          <p className="text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
            You found a little corner of my internet. Some things feel a little
            too personal for the entire internet, but I&apos;m happy to share
            them with the right people.
          </p>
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
        <div className="pl-3 space-y-1.5 mb-2">
          <p className="font-handwritten text-[15px] text-[var(--text-muted)]">
            what&apos;s inside 👀
          </p>
          <div
            aria-hidden="true"
            className="flex flex-col items-start gap-1.5 pl-4"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cloud-bg)] border border-[var(--border)]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--cloud-bg)] border border-[var(--border)] ml-2" />
          </div>
        </div>

        <CloudNote>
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
            the other side: picture references, more about my residencies,
            random thoughts, &amp; tiny life updates I don&apos;t usually share
            online.
          </p>

          <p>A fun little experiment I thought of 💌</p>
        </CloudNote>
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
