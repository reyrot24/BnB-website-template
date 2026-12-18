import type { Metadata } from "next";
import Link from "next/link";
import { RoomCard } from "@/components/site/RoomCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { isRoomAvailable } from "@/lib/availability";
import { formatDate, isIsoDate, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import { AvailabilitySearch } from "../AvailabilitySearch";

export const metadata: Metadata = { title: "Rooms & rates" };

export default async function RoomsPage({ searchParams }: PageProps<"/rooms">) {
  const sp = await searchParams;
  const db = await readDb();
  const checkIn = typeof sp.checkIn === "string" && isIsoDate(sp.checkIn) ? sp.checkIn : undefined;
  const checkOut = typeof sp.checkOut === "string" && isIsoDate(sp.checkOut) ? sp.checkOut : undefined;
  const guests = Number(sp.guests) || undefined;
  const searching = Boolean(checkIn && checkOut && checkOut > checkIn);

  let rooms = db.rooms.filter((r) => r.active).sort((a, b) => a.order - b.order);
  if (searching) {
    rooms = rooms.filter(
      (r) => (!guests || r.maxGuests >= guests) && isRoomAvailable(db, r.id, checkIn!, checkOut!),
    );
  }
  const query = searching ? `?checkIn=${checkIn}&checkOut=${checkOut}${guests ? `&guests=${guests}` : ""}` : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading
        eyebrow="Rooms & rates"
        title="Find your room"
        text="All rates include a homemade breakfast, Wi‑Fi and parking."
      />
      <div className="mt-8">
        <AvailabilitySearch today={todayIso()} defaults={{ checkIn, checkOut, guests }} compact />
      </div>

      {searching && (
        <p className="mt-8 text-sm text-muted">
          {rooms.length} room{rooms.length === 1 ? "" : "s"} available from{" "}
          <strong className="text-foreground">{formatDate(checkIn!)}</strong> to{" "}
          <strong className="text-foreground">{formatDate(checkOut!)}</strong>
          {guests ? ` for ${guests} guest${guests > 1 ? "s" : ""}` : ""}.
        </p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <RoomCard key={room.id} room={room} currency={db.pricing.currency} query={query} />
        ))}
      </div>
      {rooms.length === 0 && (
        <div className="card mt-8 p-10 text-center text-muted">
          No rooms are available for those dates. Try different dates or{" "}
          <Link href="/contact" className="text-primary underline">contact us</Link>.
        </div>
      )}
    </div>
  );
}
