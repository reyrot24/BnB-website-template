import { isRoomAvailable } from "./availability";
import { isIsoDate, nightsBetween, todayIso } from "./dates";
import type { Database, Room } from "./types";

type StayInput = {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  excludeId?: string;
  /** Admins can create bookings in the past and ignore the minimum stay. */
  admin?: boolean;
};

/** Shared validation for public bookings and admin-created reservations. */
export function validateStay(db: Database, s: StayInput): { room: Room } | { error: string } {
  const room = db.rooms.find((r) => r.id === s.roomId);
  if (!room || (!s.admin && !room.active)) return { error: "Please choose a valid room." };
  if (!isIsoDate(s.checkIn) || !isIsoDate(s.checkOut)) return { error: "Please choose your dates." };
  if (s.checkOut <= s.checkIn) return { error: "Check-out must be after check-in." };
  if (!s.admin && s.checkIn < todayIso()) return { error: "Check-in can't be in the past." };
  const nights = nightsBetween(s.checkIn, s.checkOut);
  if (!s.admin && nights < db.pricing.minNights)
    return { error: `The minimum stay is ${db.pricing.minNights} night${db.pricing.minNights > 1 ? "s" : ""}.` };
  if (nights > 60) return { error: "Stays are limited to 60 nights." };
  if (!Number.isInteger(s.guests) || s.guests < 1) return { error: "Please enter the number of guests." };
  if (s.guests > room.maxGuests) return { error: `${room.name} sleeps up to ${room.maxGuests} guests.` };
  if (!isRoomAvailable(db, room.id, s.checkIn, s.checkOut, s.excludeId))
    return { error: `${room.name} is already booked for some of those nights.` };
  return { room };
}
