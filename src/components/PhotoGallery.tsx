"use client";

import { useEffect, useState } from "react";
import type { PhotoItem } from "@/lib/types";

export function PhotoGallery({ photos }: { photos?: PhotoItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight" && photos && photos.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      } else if (e.key === "ArrowLeft" && photos && photos.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos]);

  if (!photos || photos.length === 0) return null;

  const isMulti = photos.length > 1;
  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section aria-label="Photographs" className="space-y-4 pt-2">
      <h2 className="text-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
        Photographs
      </h2>

      <div
        className={
          isMulti
            ? "grid grid-cols-1 sm:grid-cols-2 gap-4 items-start"
            : "space-y-6"
        }
      >
        {photos.map((photo, index) => (
          <figure key={`${photo.src}-${index}`} className="space-y-2">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={
                photo.caption
                  ? `Open larger view: ${photo.caption}`
                  : "Open photograph in larger view"
              }
              className="block w-full text-left rounded-[8px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden hover:border-[var(--accent)] transition-colors duration-100 cursor-zoom-in focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt || photo.caption || "Photograph"}
                loading="lazy"
                className="w-full h-auto max-h-[540px] object-contain"
              />
            </button>
            {photo.caption ? (
              <figcaption className="text-[13px] text-[var(--text-secondary)] leading-[1.5]">
                {photo.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {activePhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photograph preview"
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between text-[13px] text-[#e5e5e7]">
              <span>
                {photos.length > 1 && activeIndex !== null
                  ? `${activeIndex + 1} / ${photos.length}`
                  : ""}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close photograph"
                className="rounded-md px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white transition-colors duration-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.src}
              alt={activePhoto.alt || activePhoto.caption || "Photograph"}
              className="max-w-full max-h-[80vh] w-auto h-auto object-contain rounded-[8px]"
            />

            {activePhoto.caption ? (
              <p className="text-[13.5px] text-[#d4d4d8] text-center max-w-xl">
                {activePhoto.caption}
              </p>
            ) : null}

            {photos.length > 1 ? (
              <div className="flex items-center gap-4 text-[13px] text-[#e5e5e7]">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + photos.length) % photos.length,
                    )
                  }
                  className="rounded-md px-3 py-1 bg-white/10 hover:bg-white/20 transition-colors duration-100 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % photos.length,
                    )
                  }
                  className="rounded-md px-3 py-1 bg-white/10 hover:bg-white/20 transition-colors duration-100 cursor-pointer"
                >
                  Next
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
