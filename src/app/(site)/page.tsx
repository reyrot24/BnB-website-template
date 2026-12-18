import { ArrowRight, Check, Quote } from "lucide-react";
import Link from "next/link";
import { RoomCard } from "@/components/site/RoomCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";
import { Stars } from "@/components/ui/Stars";
import { todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import { AvailabilitySearch } from "./AvailabilitySearch";

export default async function HomePage() {
  const db = await readDb();
  const { settings, pricing } = db;
  const rooms = db.rooms.filter((r) => r.active).sort((a, b) => a.order - b.order);
  const featured = rooms.filter((r) => r.featured);
  const showcase = (featured.length ? featured : rooms).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <SafeImage src={settings.heroImage} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-center px-4 py-24 sm:px-6">
          <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-white/80 uppercase">
            {settings.siteName} · {settings.tagline}
          </p>
          <h1 className="max-w-3xl text-5xl leading-[1.05] font-semibold text-white sm:text-7xl">{settings.heroTitle}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/85">{settings.heroSubtitle}</p>
          <div className="mt-10 max-w-4xl">
            <AvailabilitySearch today={todayIso()} />
          </div>
        </div>
      </section>

      {/* Amenities */}
      {settings.amenities.length > 0 && (
        <section className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-8 gap-y-3 px-4 py-6 sm:px-6">
            {settings.amenities.map((a) => (
              <span key={a} className="flex items-center gap-2 text-sm text-muted">
                <Check className="size-4 text-primary" /> {a}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* About */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 md:grid-cols-2">
        <div className="relative">
          <SafeImage src={settings.aboutImage} alt={settings.aboutTitle} className="aspect-[4/5] w-full rounded-card object-cover" />
          <div className="absolute -right-4 -bottom-6 hidden rounded-card bg-primary px-6 py-5 text-primary-foreground shadow-xl sm:block">
            <p className="font-heading text-3xl font-semibold">{rooms.length}</p>
            <p className="text-xs tracking-wider uppercase opacity-80">unique rooms</p>
          </div>
        </div>
        <div>
          <SectionHeading eyebrow="Our story" title={settings.aboutTitle} />
          <div className="mt-5 space-y-4 leading-relaxed text-muted">
            {settings.aboutText.split(/\n{2,}/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Link href="/contact" className="btn-outline mt-8">
            Get in touch <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Rooms */}
      <section className="bg-surface py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Stay with us" title="Our rooms" text="Each room is individually decorated and comes with breakfast included." />
            <Link href="/rooms" className="btn-ghost text-primary">
              View all rooms <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.map((room) => (
              <RoomCard key={room.id} room={room} currency={pricing.currency} />
            ))}
          </div>
        </div>
      </section>

      {/* Gallery teaser */}
      {db.gallery.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionHeading eyebrow="Gallery" title="A glimpse of life here" center />
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
            {db.gallery.slice(0, 6).map((img, i) => (
              <Link
                key={img.id}
                href="/gallery"
                className={`group overflow-hidden rounded-card ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <SafeImage
                  src={img.src}
                  alt={img.caption}
                  loading="lazy"
                  className="aspect-square size-full object-cover transition duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/gallery" className="btn-outline">See the full gallery</Link>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {db.testimonials.length > 0 && (
        <section className="bg-primary/5 py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading eyebrow="Guest reviews" title="What our guests say" center />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {db.testimonials.map((t) => (
                <figure key={t.id} className="card flex flex-col p-6">
                  <Quote className="size-8 text-accent" />
                  <blockquote className="mt-3 flex-1 leading-relaxed text-foreground/90">“{t.text}”</blockquote>
                  <figcaption className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-muted">{t.location}</p>
                    </div>
                    <Stars rating={t.rating} />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="rounded-card bg-primary px-6 py-16 text-center text-primary-foreground sm:px-16">
          <h2 className="text-3xl font-semibold sm:text-4xl">Ready for a slower pace?</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-85">
            Check-in from {settings.checkInTime}, check-out by {settings.checkOutTime}. Breakfast is always on us.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/rooms" className="btn bg-primary-foreground px-6 py-3 text-primary hover:opacity-90">
              Book your stay
            </Link>
            <Link href="/contact" className="btn border border-primary-foreground/40 px-6 py-3 hover:bg-primary-foreground/10">
              Ask a question
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
