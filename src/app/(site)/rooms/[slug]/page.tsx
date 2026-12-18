import { ArrowLeft, BedDouble, Check, Clock, Maximize2, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/site/BookingWidget";
import { RoomGallery } from "@/components/site/RoomGallery";
import { blockingReservations } from "@/lib/availability";
import { isIsoDate, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/rooms/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const db = await readDb();
  const room = db.rooms.find((r) => r.slug === slug && r.active);
  return room ? { title: room.name, description: room.shortDescription } : {};
}

export default async function RoomPage({ params, searchParams }: PageProps<"/rooms/[slug]">) {
  const [{ slug }, sp, db] = await Promise.all([params, searchParams, readDb()]);
  const room = db.rooms.find((r) => r.slug === slug && r.active);
  if (!room) notFound();

  const today = todayIso();
  const booked = blockingReservations(db, room.id)
    .filter((r) => r.checkOut > today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
    .map(({ checkIn, checkOut }) => ({ checkIn, checkOut }));

  const initial = {
    checkIn: typeof sp.checkIn === "string" && isIsoDate(sp.checkIn) ? sp.checkIn : undefined,
    checkOut: typeof sp.checkOut === "string" && isIsoDate(sp.checkOut) ? sp.checkOut : undefined,
    guests: Number(sp.guests) || undefined,
  };

  const others = db.rooms.filter((r) => r.active && r.id !== room.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary">
        <ArrowLeft className="size-4" /> All rooms
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <RoomGallery images={room.images} name={room.name} />

          <h1 className="mt-8 text-4xl font-semibold">{room.name}</h1>
          <p className="mt-2 text-lg text-muted">{room.shortDescription}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { icon: Users, text: `Up to ${room.maxGuests} guests` },
              { icon: BedDouble, text: room.beds },
              ...(room.size ? [{ icon: Maximize2, text: `${room.size} m²` }] : []),
              { icon: Clock, text: `In ${db.settings.checkInTime} · Out ${db.settings.checkOutTime}` },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm">
                <Icon className="size-4 text-primary" /> {text}
              </span>
            ))}
          </div>

          <div className="mt-8 space-y-4 leading-relaxed text-foreground/85">
            {room.description.split(/\n{2,}/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {room.amenities.length > 0 && (
            <div className="mt-10">
              <h2 className="text-2xl font-semibold">Amenities</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {room.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-primary" /> {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <BookingWidget room={room} pricing={db.pricing} booked={booked} today={today} initial={initial} />
        </div>
      </div>

      {others.length > 0 && (
        <div className="mt-20 border-t border-border pt-12">
          <h2 className="text-2xl font-semibold">You might also like</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((r) => (
              <Link key={r.id} href={`/rooms/${r.slug}`} className="card p-4 transition hover:border-primary">
                <p className="font-heading text-lg font-semibold">{r.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{r.shortDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
