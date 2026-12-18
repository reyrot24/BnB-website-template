"use client";

import Link from "next/link";
import { useState } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFormAction } from "@/components/ui/useFormAction";
import { saveReservation } from "@/lib/actions/admin";
import { addDays, isIsoDate } from "@/lib/dates";
import { formatMoney, quoteStay } from "@/lib/pricing";
import type { PricingSettings, Reservation, Room } from "@/lib/types";

export function ReservationForm({
  reservation,
  rooms,
  pricing,
  today,
  defaults = {},
}: {
  defaults?: { roomId?: string; checkIn?: string };
  reservation?: Reservation;
  rooms: Room[];
  pricing: PricingSettings;
  today: string;
}) {
  const { state, pending, onSubmit } = useFormAction(saveReservation);
  const [roomId, setRoomId] = useState(reservation?.roomId ?? defaults.roomId ?? rooms[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState(reservation?.checkIn ?? defaults.checkIn ?? today);
  const [checkOut, setCheckOut] = useState(reservation?.checkOut ?? addDays(defaults.checkIn ?? today, 2));
  const [customTotal, setCustomTotal] = useState(reservation ? String(reservation.total) : "");
  const [manual, setManual] = useState(Boolean(reservation));

  const room = rooms.find((r) => r.id === roomId);
  const quote =
    room && isIsoDate(checkIn) && isIsoDate(checkOut) && checkOut > checkIn ? quoteStay(room, pricing, checkIn, checkOut) : null;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="id" value={reservation?.id ?? ""} />

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Stay</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="roomId">Room</label>
            <select id="roomId" name="roomId" value={roomId} onChange={(e) => setRoomId(e.target.value)} className="input">
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}{r.active ? "" : " (hidden)"} — max {r.maxGuests}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={reservation?.status ?? "confirmed"} className="input capitalize">
              {["pending", "confirmed", "cancelled", "completed"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="checkIn">Check-in</label>
            <input id="checkIn" type="date" name="checkIn" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="checkOut">Check-out</label>
            <input id="checkOut" type="date" name="checkOut" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="guests">Guests</label>
            <input id="guests" type="number" name="guests" min={1} max={room?.maxGuests} defaultValue={reservation?.guests ?? 2} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="total">Total ({pricing.currency})</label>
            {manual ? (
              <input id="total" type="number" name="total" step="0.01" min={0} value={customTotal} onChange={(e) => setCustomTotal(e.target.value)} className="input" />
            ) : (
              <div className="input bg-foreground/[0.03]">{quote ? formatMoney(quote.total, pricing.currency) : "—"}</div>
            )}
            <label className="mt-1.5 flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={!manual}
                onChange={(e) => {
                  setManual(!e.target.checked);
                  if (!e.target.checked && quote) setCustomTotal(String(quote.total));
                }}
                className="accent-[var(--primary)]"
              />
              Calculate automatically from rates
              {quote && manual && <span>(rates give {formatMoney(quote.total, pricing.currency)})</span>}
            </label>
          </div>
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Guest</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="guestName">Name</label>
            <input id="guestName" name="guestName" required defaultValue={reservation?.guestName} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" name="email" defaultValue={reservation?.email} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" name="phone" defaultValue={reservation?.phone} className="input" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" rows={3} defaultValue={reservation?.notes} className="input" />
        </div>
      </section>

      <FormAlert state={state} />
      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Saving…">{reservation ? "Save reservation" : "Create reservation"}</SubmitButton>
        <Link href="/admin/reservations" className="btn-ghost">Cancel</Link>
      </div>
    </form>
  );
}
