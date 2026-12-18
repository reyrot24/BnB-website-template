import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { RoomForm } from "@/components/admin/RoomForm";
import { readDb } from "@/lib/db";

export default async function EditRoomPage({ params }: PageProps<"/admin/rooms/[id]">) {
  const { id } = await params;
  const db = await readDb();
  const room = db.rooms.find((r) => r.id === id);
  if (!room) notFound();
  return (
    <>
      <PageHeader
        title={`Edit ${room.name}`}
        actions={
          room.active && (
            <Link href={`/rooms/${room.slug}`} target="_blank" className="btn-outline">
              <ExternalLink className="size-4" /> View on site
            </Link>
          )
        }
      />
      <RoomForm room={room} currency={db.pricing.currency} />
    </>
  );
}
