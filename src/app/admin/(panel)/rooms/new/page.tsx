import { PageHeader } from "@/components/admin/PageHeader";
import { RoomForm } from "@/components/admin/RoomForm";
import { readDb } from "@/lib/db";

export default async function NewRoomPage() {
  const db = await readDb();
  return (
    <>
      <PageHeader title="Add room" />
      <RoomForm currency={db.pricing.currency} />
    </>
  );
}
