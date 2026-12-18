import { BedDouble, Maximize2, Users } from "lucide-react";
import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatMoney } from "@/lib/pricing";
import type { Room } from "@/lib/types";

export function RoomCard({ room, currency, query = "" }: { room: Room; currency: string; query?: string }) {
  return (
    <Link
      href={`/rooms/${room.slug}${query}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SafeImage
          src={room.images[0]}
          alt={room.name}
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 right-3 rounded-full bg-background/90 px-3 py-1 text-sm font-medium shadow-sm backdrop-blur">
          from {formatMoney(room.basePrice, currency)}
          <span className="text-muted"> / night</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-semibold group-hover:text-primary">{room.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{room.shortDescription}</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Users className="size-3.5 text-primary" />{room.maxGuests} guests</span>
          <span className="flex items-center gap-1.5"><BedDouble className="size-3.5 text-primary" />{room.beds}</span>
          {room.size > 0 && (
            <span className="flex items-center gap-1.5"><Maximize2 className="size-3.5 text-primary" />{room.size} m²</span>
          )}
        </div>
      </div>
    </Link>
  );
}
