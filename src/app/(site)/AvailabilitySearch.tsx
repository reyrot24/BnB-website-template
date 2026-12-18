import { Search } from "lucide-react";

/** GET form that sends dates to /rooms, where available rooms are filtered. */
export function AvailabilitySearch({
  today,
  defaults = {},
  compact = false,
}: {
  today: string;
  defaults?: { checkIn?: string; checkOut?: string; guests?: number };
  compact?: boolean;
}) {
  return (
    <form
      action="/rooms"
      className={`grid gap-3 rounded-card bg-surface p-4 text-left shadow-xl shadow-black/10 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end ${
        compact ? "" : "sm:p-5"
      }`}
    >
      <div>
        <label className="label" htmlFor="s-in">Check-in</label>
        <input id="s-in" type="date" name="checkIn" min={today} defaultValue={defaults.checkIn} className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="s-out">Check-out</label>
        <input id="s-out" type="date" name="checkOut" min={today} defaultValue={defaults.checkOut} className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="s-g">Guests</label>
        <select id="s-g" name="guests" defaultValue={defaults.guests ?? 2} className="input sm:w-28">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-primary h-[38px]">
        <Search className="size-4" /> Check availability
      </button>
    </form>
  );
}
