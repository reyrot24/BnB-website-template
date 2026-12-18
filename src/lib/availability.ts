import { rangesOverlap } from "./dates";
import type { Database, Reservation } from "./types";

/** Reservations in these states hold the room. */
export const BLOCKING_STATUSES: Reservation["status"][] = ["pending", "confirmed"];

export function blockingReservations(db: Database, roomId: string, excludeId?: string) {
  return db.reservations.filter(
    (r) => r.roomId === roomId && r.id !== excludeId && BLOCKING_STATUSES.includes(r.status),
  );
}

export function isRoomAvailable(
  db: Database,
  roomId: string,
  checkIn: string,
  checkOut: string,
  excludeId?: string,
) {
  return !blockingReservations(db, roomId, excludeId).some((r) =>
    rangesOverlap(checkIn, checkOut, r.checkIn, r.checkOut),
  );
}

export function generateReference(db: Database) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    let ref = "BB-";
    for (let i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
    if (!db.reservations.some((r) => r.reference === ref)) return ref;
  }
}
