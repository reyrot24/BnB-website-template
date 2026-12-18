import { eachNight, parseDate } from "./dates";
import type { PricingSettings, Room } from "./types";

export type NightPrice = { date: string; price: number; season: string | null };

export type Quote = {
  nights: number;
  nightly: NightPrice[];
  subtotal: number;
  cleaningFee: number;
  tax: number;
  total: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Friday and Saturday nights use the weekend price when one is set. */
function isWeekendNight(date: string) {
  const d = parseDate(date).getUTCDay();
  return d === 5 || d === 6;
}

export function priceForNight(room: Room, pricing: PricingSettings, date: string): NightPrice {
  let price = room.weekendPrice && isWeekendNight(date) ? room.weekendPrice : room.basePrice;
  // If several seasons overlap, the one with the largest adjustment wins.
  const season = pricing.seasonalRates
    .filter((s) => date >= s.startDate && date <= s.endDate)
    .sort((a, b) => Math.abs(b.adjustment) - Math.abs(a.adjustment))[0];
  if (season) price = price * (1 + season.adjustment / 100);
  return { date, price: round2(price), season: season?.name ?? null };
}

export function quoteStay(
  room: Room,
  pricing: PricingSettings,
  checkIn: string,
  checkOut: string,
): Quote {
  const nightly = eachNight(checkIn, checkOut).map((d) => priceForNight(room, pricing, d));
  const subtotal = round2(nightly.reduce((s, n) => s + n.price, 0));
  const cleaningFee = nightly.length ? pricing.cleaningFee : 0;
  const tax = round2(((subtotal + cleaningFee) * pricing.taxPercent) / 100);
  return {
    nights: nightly.length,
    nightly,
    subtotal,
    cleaningFee,
    tax,
    total: round2(subtotal + cleaningFee + tax),
  };
}

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
