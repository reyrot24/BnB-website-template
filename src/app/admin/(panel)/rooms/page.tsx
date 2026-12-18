import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { ActionButton, ConfirmButton } from "@/components/ui/ConfirmButton";
import { SafeImage } from "@/components/ui/SafeImage";
import { deleteRoom, moveRoom, toggleRoom } from "@/lib/actions/admin";
import { todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";

export default async function AdminRoomsPage() {
  const db = await readDb();
  const rooms = [...db.rooms].sort((a, b) => a.order - b.order);
  const today = todayIso();
  const upcoming = (id: string) =>
    db.reservations.filter((r) => r.roomId === id && r.checkOut >= today && (r.status === "confirmed" || r.status === "pending")).length;

  return (
    <>
      <PageHeader
        title="Rooms"
        description="Add, edit, reorder and hide rooms."
        actions={<Link href="/admin/rooms/new" className="btn-primary"><Plus className="size-4" /> Add room</Link>}
      />

      <div className="space-y-3">
        {rooms.map((room, i) => (
          <div key={room.id} className={`card flex flex-col gap-4 p-4 sm:flex-row sm:items-center ${room.active ? "" : "opacity-60"}`}>
            <SafeImage src={room.images[0]} alt={room.name} className="aspect-[4/3] w-full shrink-0 rounded-btn object-cover sm:w-32" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/rooms/${room.id}`} className="font-heading text-lg font-semibold hover:text-primary">{room.name}</Link>
                {room.featured && <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs">Featured</span>}
                {!room.active && <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-700">Hidden</span>}
              </div>
              <p className="mt-0.5 text-sm text-muted">
                {formatMoney(room.basePrice, db.pricing.currency)}/night
                {room.weekendPrice ? ` · ${formatMoney(room.weekendPrice, db.pricing.currency)} weekends` : ""} · up to {room.maxGuests} guests · {upcoming(room.id)} upcoming bookings
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <ActionButton action={moveRoom.bind(null, room.id, -1)} className="btn-ghost p-2" title="Move up">
                <ArrowUp className={`size-4 ${i === 0 ? "opacity-30" : ""}`} />
              </ActionButton>
              <ActionButton action={moveRoom.bind(null, room.id, 1)} className="btn-ghost p-2" title="Move down">
                <ArrowDown className={`size-4 ${i === rooms.length - 1 ? "opacity-30" : ""}`} />
              </ActionButton>
              <ActionButton action={toggleRoom.bind(null, room.id, "featured")} className="btn-ghost p-2" title={room.featured ? "Unfeature" : "Feature on homepage"}>
                <Star className={`size-4 ${room.featured ? "fill-accent text-accent" : ""}`} />
              </ActionButton>
              <ActionButton action={toggleRoom.bind(null, room.id, "active")} className="btn-ghost p-2" title={room.active ? "Hide from website" : "Show on website"}>
                {room.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </ActionButton>
              <Link href={`/admin/rooms/${room.id}`} className="btn-ghost p-2" title="Edit"><Pencil className="size-4" /></Link>
              <ConfirmButton action={deleteRoom.bind(null, room.id)} confirmLabel="Delete?" title="Delete room" className="btn-ghost p-2 text-red-600">
                <Trash2 className="size-4" />
              </ConfirmButton>
            </div>
          </div>
        ))}
        {rooms.length === 0 && <div className="card p-10 text-center text-muted">No rooms yet. Add your first room.</div>}
      </div>
    </>
  );
}
