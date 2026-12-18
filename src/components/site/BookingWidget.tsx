"use client";

import { CalendarCheck, CircleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFormAction } from "@/components/ui/useFormAction";
import { createBooking } from "@/lib/actions/public";
import { addDays, formatDate, isIsoDate, rangesOverlap } from "@/lib/dates";
import { formatMoney, quoteStay } from "@/lib/pricing";
import type { PricingSettings, Room } from "@/lib/types";

export function BookingWidget({
  room,
  pricing,
  booked,
  today,
  initial,
}: {
  room: Room;
  pricing: PricingSettings;
  booked: { checkIn: string; checkOut: string }[];
  today: string;
  initial: { checkIn?: string; checkOut?: string; guests?: number };
}) {
  const { state, pending, onSubmit } = useFormAction(createBooking);
  const [checkIn, setCheckIn] = useState(initial.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial.checkOut ?? "");
  const [guests, setGuests] = useState(Math.min(initial.guests ?? 2, room.maxGuests));

  const validDates = isIsoDate(checkIn) && isIsoDate(checkOut) && checkOut > checkIn;
  const quote = useMemo(
    () => (validDates ? quoteStay(room, pricing, checkIn, checkOut) : null),
    [validDates, room, pricing, checkIn, checkOut],
  );
  const conflict = validDates && booked.some((b) => rangesOverlap(checkIn, checkOut, b.checkIn, b.checkOut));
  const tooShort = quote !== null && quote.nights < pricing.minNights;

  if (state?.ok) {
    return (
      <div className="card p-6 text-center">
        <CalendarCheck className="mx-auto size-10 text-primary" />
        <h3 className="mt-3 text-xl font-semibold">Request sent!</h3>
        <p className="mt-2 text-sm text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6 shadow-xl shadow-foreground/5">
      <input type="hidden" name="roomId" value={room.id} />
      <div className="flex items-baseline justify-between">
        <p>
          <span className="font-heading text-3xl font-semibold">{formatMoney(room.basePrice, pricing.currency)}</span>
          <span className="text-sm text-muted"> / night</span>
        </p>
        {room.weekendPrice && (
          <p className="text-xs text-muted">Fri–Sat {formatMoney(room.weekendPrice, pricing.currency)}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="checkIn">Check-in</label>
          <input
            id="checkIn"
            type="date"
            name="checkIn"
            min={today}
            required
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (!checkOut || checkOut <= e.target.value) setCheckOut(addDays(e.target.value, Math.max(1, pricing.minNights)));
            }}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="checkOut">Check-out</label>
          <input
            id="checkOut"
            type="date"
            name="checkOut"
            min={checkIn ? addDays(checkIn, 1) : addDays(today, 1)}
            required
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="input"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="guests">Guests</label>
        <select id="guests" name="guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input">
          {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n} guest{n > 1 ? "s" : ""}</option>
          ))}
        </select>
      </div>

      {conflict && (
        <p className="flex items-start gap-2 rounded-btn bg-red-50 p-3 text-sm text-red-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" /> Sorry — this room is already booked for some of those nights.
        </p>
      )}
      {tooShort && (
        <p className="rounded-btn bg-amber-50 p-3 text-sm text-amber-800">
          Minimum stay is {pricing.minNights} nights.
        </p>
      )}

      {quote && quote.nights > 0 && !conflict && (
        <dl className="space-y-1.5 border-y border-border py-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">{quote.nights} night{quote.nights > 1 ? "s" : ""}</dt>
            <dd>{formatMoney(quote.subtotal, pricing.currency)}</dd>
          </div>
          {quote.nightly.some((n) => n.season) && (
            <p className="text-xs text-accent">Includes seasonal rates: {[...new Set(quote.nightly.map((n) => n.season).filter(Boolean))].join(", ")}</p>
          )}
          {quote.cleaningFee > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted">Cleaning fee</dt>
              <dd>{formatMoney(quote.cleaningFee, pricing.currency)}</dd>
            </div>
          )}
          {quote.tax > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted">Taxes ({pricing.taxPercent}%)</dt>
              <dd>{formatMoney(quote.tax, pricing.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between pt-1.5 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatMoney(quote.total, pricing.currency)}</dd>
          </div>
        </dl>
      )}

      <div className="space-y-3">
        <input name="guestName" required placeholder="Full name" className="input" autoComplete="name" />
        <div className="grid grid-cols-2 gap-3">
          <input name="email" type="email" required placeholder="Email" className="input" autoComplete="email" />
          <input name="phone" type="tel" placeholder="Phone (optional)" className="input" autoComplete="tel" />
        </div>
        <textarea name="notes" rows={2} placeholder="Arrival time, special requests…" className="input resize-none" />
      </div>

      <FormAlert state={state} />
      <SubmitButton pending={pending} className="btn-primary w-full py-3" pendingText="Sending request…">
        Request to book
      </SubmitButton>
      <p className="text-center text-xs text-muted">You won&apos;t be charged yet — we&apos;ll confirm availability by email.</p>

      {booked.length > 0 && (
        <details className="text-xs text-muted">
          <summary className="cursor-pointer hover:text-foreground">Already booked dates</summary>
          <ul className="mt-2 space-y-1">
            {booked.map((b, i) => (
              <li key={i}>{formatDate(b.checkIn)} → {formatDate(b.checkOut)}</li>
            ))}
          </ul>
        </details>
      )}
    </form>
  );
}
