import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReservationForm } from "@/components/admin/ReservationForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDateTime, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";

export default async function EditReservationPage({ params }: PageProps<"/admin/reservations/[id]">) {
  const { id } = await params;
  const db = await readDb();
  const reservation = db.reservations.find((r) => r.id === id);
  if (!reservation) notFound();
  return (
    <>
      <PageHeader
        title={`Reservation ${reservation.reference}`}
        description={`Created ${formatDateTime(reservation.createdAt)} via ${reservation.source === "website" ? "the website" : "the dashboard"}`}
        actions={<StatusBadge status={reservation.status} />}
      />
      <ReservationForm reservation={reservation} rooms={db.rooms} pricing={db.pricing} today={todayIso()} />
    </>
  );
}
