import type { Metadata } from "next";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import { SectionHeading } from "@/components/site/SectionHeading";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const { gallery } = await readDb();
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading eyebrow="Gallery" title="Around the house" text="Rooms, breakfasts, sunsets and everything in between." center />
      <div className="mt-10">
        {gallery.length ? <GalleryGrid images={gallery} /> : <p className="text-center text-muted">No photos yet.</p>}
      </div>
    </div>
  );
}
