import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { addDays, daysInMonth, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import type { Reservation } from "@/lib/types";

const COLORS: Record<Reservation["status"], string> = {
  pending: "bg-amber-200 text-amber-900 hover:bg-amber-300",
  confirmed: "bg-primary text-primary-foreground hover:brightness-110",
  completed: "bg-sky-200 text-sky-900 hover:bg-sky-300",
  cancelled: "",
};

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendar">) {
  const sp = await searchParams;
  const db = await readDb();
  const today = todayIso();
  const month = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month : today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const count = daysInMonth(y, m - 1);
  const days = Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const shift = (d: number) => {
    const dt = new Date(Date.UTC(y, m - 1 + d, 1));
    return dt.toISOString().slice(0, 7);
  };
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const rooms = [...db.rooms].sort((a, b) => a.order - b.order);
  const active = db.reservations.filter((r) => r.status !== "cancelled");

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Occupancy per room. Click a booking to open it, or an empty night to create one."
        actions={
          <div className="flex items-center gap-1">
            <Link href={`/admin/calendar?month=${shift(-1)}`} className="btn-outline p-2" aria-label="Previous month"><ChevronLeft className="size-4" /></Link>
            <span className="min-w-36 text-center font-medium">{label}</span>
            <Link href={`/admin/calendar?month=${shift(1)}`} className="btn-outline p-2" aria-label="Next month"><ChevronRight className="size-4" /></Link>
            <Link href="/admin/calendar" className="btn-ghost ml-1">Today</Link>
          </div>
        }
      />

      <div className="card overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-36 border-b border-border bg-surface px-3 py-2 text-left font-medium text-muted">Room</th>
              {days.map((d) => {
                const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
                return (
                  <th
                    key={d}
                    className={`min-w-8 border-b border-l border-border px-0 py-2 text-center font-medium ${
                      d === today ? "bg-primary/15 text-primary" : dow === 0 || dow === 6 ? "bg-foreground/[0.03] text-muted" : "text-muted"
                    }`}
                  >
                    <div className="text-[10px] opacity-70">{"SMTWTFS"[dow]}</div>
                    {Number(d.slice(8))}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id}>
                <td className="sticky left-0 z-10 border-b border-border bg-surface px-3 py-2 font-medium whitespace-nowrap">{room.name}</td>
                {days.map((d) => {
                  const res = active.find((r) => r.roomId === room.id && r.checkIn <= d && d < r.checkOut);
                  if (!res) {
                    return (
                      <td key={d} className={`border-b border-l border-border p-0 ${d === today ? "bg-primary/5" : ""}`}>
                        <Link
                          href={`/admin/reservations/new?room=${room.id}&checkIn=${d}`}
                          className="block h-9 w-full hover:bg-primary/10"
                          title={`Book ${room.name} from ${d}`}
                        />
                      </td>
                    );
                  }
                  const isStart = res.checkIn === d || d === days[0];
                  return (
                    <td key={d} className="border-b border-border p-0 py-1">
                      <Link
                        href={`/admin/reservations/${res.id}`}
                        title={`${res.guestName} · ${res.checkIn} → ${res.checkOut} (${res.status})`}
                        className={`relative block h-7 overflow-visible whitespace-nowrap ${COLORS[res.status]} ${res.checkIn === d ? "ml-0.5 rounded-l-md" : ""} ${
                          addDays(res.checkOut, -1) === d ? "mr-0.5 rounded-r-md" : ""
                        }`}
                      >
                        {isStart && <span className="absolute top-1/2 left-1.5 z-[1] -translate-y-1/2 font-medium">{res.guestName}</span>}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-primary" /> Confirmed</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-amber-200" /> Pending</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-sky-200" /> Completed</span>
      </div>
    </>
  );
}
