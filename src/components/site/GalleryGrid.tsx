"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import type { GalleryImage } from "@/lib/types";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const categories = useMemo(() => ["All", ...new Set(images.map((i) => i.category))], [images]);
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState<number | null>(null);
  const shown = filter === "All" ? images : images.filter((i) => i.category === filter);

  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? null : (i + d + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  const current = index !== null ? shown[index] : null;

  return (
    <>
      {categories.length > 2 && (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                filter === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted hover:border-primary hover:text-primary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setIndex(i)}
            className="group relative mb-4 block w-full overflow-hidden rounded-card break-inside-avoid"
          >
            <SafeImage src={img.src} alt={img.caption} loading="lazy" className="w-full object-cover transition duration-500 group-hover:scale-105" />
            {img.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 text-left text-sm text-white opacity-0 transition group-hover:opacity-100">
                {img.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setIndex(null)}>
          <button type="button" className="absolute top-4 right-4 p-2 text-white/80 hover:text-white" aria-label="Close">
            <X className="size-7" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(-1); }}
            className="absolute left-2 p-3 text-white/80 hover:text-white sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft className="size-8" />
          </button>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <SafeImage src={current.src} alt={current.caption} className="max-h-[80vh] w-auto rounded-card object-contain" />
            <figcaption className="mt-3 text-center text-sm text-white/80">
              {current.caption} <span className="text-white/40">· {index! + 1} / {shown.length}</span>
            </figcaption>
          </figure>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(1); }}
            className="absolute right-2 p-3 text-white/80 hover:text-white sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="size-8" />
          </button>
        </div>
      )}
    </>
  );
}
