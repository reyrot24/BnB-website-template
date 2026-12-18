"use client";

import { useState, useTransition } from "react";
import { setReservationStatus } from "@/lib/actions/admin";
import type { ReservationStatus } from "@/lib/types";
import { STATUS_STYLES } from "./StatusBadge";

const OPTIONS: ReservationStatus[] = ["pending", "confirmed", "cancelled", "completed"];

/** Inline status changer for reservation lists. */
export function StatusSelect({ id, status }: { id: string; status: ReservationStatus }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <select
        value={status}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as ReservationStatus;
          setError(null);
          start(async () => {
            const res = await setReservationStatus(id, next);
            if (res?.error) setError(res.error);
          });
        }}
        className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium capitalize outline-none ${STATUS_STYLES[status]} ${pending ? "opacity-50" : ""}`}
        aria-label="Reservation status"
      >
        {OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      {error && <p className="mt-1 max-w-48 text-xs text-red-600">{error}</p>}
    </div>
  );
}
