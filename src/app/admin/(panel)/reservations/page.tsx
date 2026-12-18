import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteReservation } from "@/lib/actions/admin";
import { formatDate, nightsBetween, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";

const STATUS_TABS = ["all", "pending", "confirmed", "completed", "cancelled"] as const;
const WHEN = { upcoming: "Upcoming", past: "Past", all: "All dates" } as const;

export default async function ReservationsPage({ searchParams }: PageProps<"/admin/reservations">) {
  const sp = await searchParams;
  const db = await readDb();
  const today = todayIso();
  const status = STATUS_TABS.find((s) => s === sp.status) ?? "all";
  const when = (Object.keys(WHEN) as (keyof typeof WHEN)[]).find((w) => w === sp.when) ?? "all";
  const roomFilter = typeof sp.room === "string" ? sp.room : "";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const roomName = (id: string) => db.rooms.find((r) => r.id === id)?.name ?? "Deleted room";

  const list = db.reservations
    .filter((r) => status === "all" || r.status === status)
    .filter((r) => when === "all" || (when === "upcoming" ? r.checkOut >= today : r.checkOut < today))
    .filter((r) => !roomFilter || r.roomId === roomFilter)
    .filter((r) => !q || [r.guestName, r.email, r.reference, r.phone].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => (when === "past" ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)));

  const href = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ status, when, room: roomFilter, q, ...patch });
    for (const [k, v] of [...p]) if (!v || v === "all") p.delete(k);
    const s = p.toString();
    return `/admin/reservations${s ? `?${s}` : ""}`;
  };
  const totalValue = list.filter((r) => r.status !== "cancelled").reduce((s, r) => s + r.total, 0);

  return (
    <>
      <PageHeader
        title="Reservations"
        description={`${list.length} reservation${list.length === 1 ? "" : "s"} · ${formatMoney(totalValue, db.pricing.currency)} (excl. cancelled)`}
        actions={<Link href="/admin/reservations/new" className="btn-primary"><Plus className="size-4" /> New reservation</Link>}
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {STATUS_TABS.map((s) => (
          <Link
            key={s}
            href={href({ status: s })}
            className={`rounded-full px-3.5 py-1.5 text-sm capitalize transition ${
              status === s ? "bg-primary text-primary-foreground" : "bg-surface text-muted ring-1 ring-border hover:text-foreground"
            }`}
          >
            {s}
            <span className="ml-1.5 opacity-60">
              {s === "all" ? db.reservations.length : db.reservations.filter((r) => r.status === s).length}
            </span>
          </Link>
        ))}
      </div>

      <form className="mb-6 flex flex-wrap gap-2">
        <input type="hidden" name="status" value={status} />
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search guest, email or reference…" className="input pl-9" />
        </div>
        <select name="when" defaultValue={when} className="input w-auto">
          {Object.entries(WHEN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select name="room" defaultValue={roomFilter} className="input w-auto">
          <option value="">All rooms</option>
          {db.rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <button className="btn-outline">Filter</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-border text-left text-xs tracking-wider text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Guest</th>
              <th className="px-4 py-3 font-medium">Room</th>
              <th className="px-4 py-3 font-medium">Dates</th>
              <th className="px-4 py-3 font-medium">Guests</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((r) => (
              <tr key={r.id} className="align-top hover:bg-foreground/[0.02]">
                <td className="px-4 py-3">
                  <Link href={`/admin/reservations/${r.id}`} className="font-medium hover:text-primary">{r.guestName}</Link>
                  <p className="text-xs text-muted">{r.reference} · {r.email || "no email"}</p>
                </td>
                <td className="px-4 py-3">{roomName(r.roomId)}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(r.checkIn)} → {formatDate(r.checkOut)}
                  <p className="text-xs text-muted">{nightsBetween(r.checkIn, r.checkOut)} nights</p>
                </td>
                <td className="px-4 py-3">{r.guests}</td>
                <td className="px-4 py-3 font-medium">{formatMoney(r.total, db.pricing.currency)}</td>
                <td className="px-4 py-3"><StatusSelect id={r.id} status={r.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/reservations/${r.id}`} className="btn-ghost p-2" title="Edit"><Pencil className="size-4" /></Link>
                    <ConfirmButton action={deleteReservation.bind(null, r.id)} confirmLabel="Delete?" className="btn-ghost p-2 text-red-600" title="Delete">
                      <Trash2 className="size-4" />
                    </ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-10 text-center text-muted">No reservations match these filters.</p>}
      </div>
    </>
  );
}
