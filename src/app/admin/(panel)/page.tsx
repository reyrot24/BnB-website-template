import { ArrowRight, BedDouble, CalendarCheck, CircleDollarSign, Hourglass, LogIn, LogOut, Mail } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { addDays, daysInMonth, eachNight, formatDate, formatDateTime, todayIso } from "@/lib/dates";
import { readDb } from "@/lib/db";
import { formatMoney } from "@/lib/pricing";

export default async function DashboardPage() {
  const db = await readDb();
  const today = todayIso();
  const cur = db.pricing.currency;
  const roomName = (id: string) => db.rooms.find((r) => r.id === id)?.name ?? "Deleted room";
  const live = db.reservations.filter((r) => r.status === "confirmed" || r.status === "completed");

  // This month
  const monthPrefix = today.slice(0, 7);
  const [y, m] = monthPrefix.split("-").map(Number);
  const nightsInMonth = daysInMonth(y, m - 1);
  const activeRooms = db.rooms.filter((r) => r.active).length || 1;
  let bookedNights = 0;
  let revenue = 0;
  for (const r of live) {
    const nights = eachNight(r.checkIn, r.checkOut);
    const inMonth = nights.filter((d) => d.startsWith(monthPrefix)).length;
    bookedNights += inMonth;
    if (nights.length) revenue += (r.total * inMonth) / nights.length;
  }
  const occupancy = Math.round((bookedNights / (nightsInMonth * activeRooms)) * 100);

  const pending = db.reservations.filter((r) => r.status === "pending").sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const arrivals = db.reservations
    .filter((r) => r.status === "confirmed" && r.checkIn >= today && r.checkIn <= addDays(today, 7))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const departures = db.reservations
    .filter((r) => r.status === "confirmed" && r.checkOut >= today && r.checkOut <= addDays(today, 7))
    .sort((a, b) => a.checkOut.localeCompare(b.checkOut));
  const inHouse = db.reservations.filter((r) => r.status === "confirmed" && r.checkIn <= today && r.checkOut > today);
  const unread = db.messages.filter((x) => !x.read);

  const stats = [
    { label: "Revenue this month", value: formatMoney(Math.round(revenue), cur), icon: CircleDollarSign },
    { label: "Occupancy this month", value: `${occupancy}%`, icon: BedDouble },
    { label: "Guests in house", value: String(inHouse.length), icon: CalendarCheck },
    { label: "Pending requests", value: String(pending.length), icon: Hourglass },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Today is ${formatDate(today, { weekday: "long" })}`}
        actions={<Link href="/admin/reservations/new" className="btn-primary">New reservation</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <Icon className="size-5 text-primary" />
            </div>
            <p className="mt-2 font-heading text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Pending requests" href="/admin/reservations?status=pending" empty="No pending requests 🎉">
          {pending.slice(0, 6).map((r) => (
            <Row key={r.id} href={`/admin/reservations/${r.id}`}>
              <div>
                <p className="font-medium">{r.guestName}</p>
                <p className="text-xs text-muted">{roomName(r.roomId)} · {formatDate(r.checkIn)} → {formatDate(r.checkOut)}</p>
              </div>
              <span className="text-sm font-medium">{formatMoney(r.total, cur)}</span>
            </Row>
          ))}
        </Panel>

        <Panel title="Arrivals & departures (next 7 days)" href="/admin/calendar" empty="Nothing scheduled this week.">
          {[
            ...arrivals.map((r) => ({ r, type: "in" as const, date: r.checkIn })),
            ...departures.map((r) => ({ r, type: "out" as const, date: r.checkOut })),
          ]
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 8)
            .map(({ r, type, date }) => (
              <Row key={r.id + type} href={`/admin/reservations/${r.id}`}>
                <div className="flex items-center gap-3">
                  {type === "in" ? <LogIn className="size-4 text-emerald-600" /> : <LogOut className="size-4 text-sky-600" />}
                  <div>
                    <p className="font-medium">{r.guestName}</p>
                    <p className="text-xs text-muted">{roomName(r.roomId)}</p>
                  </div>
                </div>
                <span className="text-sm text-muted">{type === "in" ? "Arrives" : "Leaves"} {formatDate(date, { year: undefined })}</span>
              </Row>
            ))}
        </Panel>

        <Panel title="Latest reservations" href="/admin/reservations" empty="No reservations yet.">
          {[...db.reservations]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 5)
            .map((r) => (
              <Row key={r.id} href={`/admin/reservations/${r.id}`}>
                <div>
                  <p className="font-medium">{r.guestName}</p>
                  <p className="text-xs text-muted">{roomName(r.roomId)} · {formatDate(r.checkIn)}</p>
                </div>
                <StatusBadge status={r.status} />
              </Row>
            ))}
        </Panel>

        <Panel title="Unread messages" href="/admin/messages" empty="Inbox zero.">
          {unread.slice(0, 5).map((msg) => (
            <Row key={msg.id} href="/admin/messages">
              <div className="flex min-w-0 items-center gap-3">
                <Mail className="size-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{msg.subject}</p>
                  <p className="truncate text-xs text-muted">{msg.name} · {formatDateTime(msg.createdAt)}</p>
                </div>
              </div>
            </Row>
          ))}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, href, empty, children }: { title: string; href: string; empty: string; children: React.ReactNode }) {
  const items = Array.isArray(children) ? children.flat().filter(Boolean) : children ? [children] : [];
  return (
    <section className="card overflow-hidden">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2 className="font-sans text-sm font-semibold">{title}</h2>
        <Link href={href} className="flex items-center gap-1 text-xs text-primary hover:underline">
          View all <ArrowRight className="size-3" />
        </Link>
      </header>
      {items.length ? <ul className="divide-y divide-border">{children}</ul> : <p className="px-5 py-8 text-center text-sm text-muted">{empty}</p>}
    </section>
  );
}

function Row({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-foreground/[0.03]">
        {children}
      </Link>
    </li>
  );
}
