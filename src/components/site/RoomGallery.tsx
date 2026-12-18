"use client";

import { useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";

/** Main image + thumbnails for the room detail page. */
export function RoomGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className="aspect-[16/10] overflow-hidden rounded-card">
        <SafeImage src={images[active]} alt={name} className="size-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className={`aspect-[4/3] overflow-hidden rounded-btn ring-offset-2 ring-offset-background transition ${
                i === active ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100"
              }`}
            >
              <SafeImage src={src} alt={`${name} photo ${i + 1}`} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
