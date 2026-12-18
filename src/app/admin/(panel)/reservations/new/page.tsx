import { PageHeader } from "@/components/admin/PageHeader";
import { ReservationForm } from "@/components/admin/ReservationForm";
import { isIsoDate, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";

export default async function NewReservationPage({ searchParams }: PageProps<"/admin/reservations/new">) {
  const [db, sp] = await Promise.all([readDb(), searchParams]);
  const defaults = {
    roomId: typeof sp.room === "string" ? sp.room : undefined,
    checkIn: typeof sp.checkIn === "string" && isIsoDate(sp.checkIn) ? sp.checkIn : undefined,
  };
  return (
    <>
      <PageHeader title="New reservation" description="Add a phone, email or walk-in booking. Use it to block dates, too." />
      {db.rooms.length ? (
        <ReservationForm defaults={defaults} rooms={db.rooms} pricing={db.pricing} today={todayIso()} />
      ) : (
        <p className="card p-8 text-muted">Add a room first.</p>
      )}
    </>
  );
}
