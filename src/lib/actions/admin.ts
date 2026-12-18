"use server";

/**
 * Server actions for the admin dashboard. Every action calls `requireAdmin()`
 * first — never rely on the UI (or proxy.ts) alone to protect a mutation.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, createSession } from "../auth";
import { BLOCKING_STATUSES, generateReference, isRoomAvailable } from "../availability";
import { validateStay } from "../booking";
import { isIsoDate } from "../dates";
import { newId, readDb, resetDb, updateDb } from "../db";
import { all, bool, EMAIL, lines, num, optionalNum, slugify, str } from "../form";
import { hashPassword, verifyPassword } from "../password";
import { quoteStay } from "../pricing";
import { sanitizeTheme } from "../theme";
import type { ActionState, ReservationStatus, Room } from "../types";
import { removeUpload, saveUpload } from "../uploads";

const refresh = () => revalidatePath("/", "layout");

/* ───────────────────────────── Uploads ───────────────────────────── */

export async function uploadImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "No file selected." };
  try {
    return { url: await saveUpload(file) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/* ────────────────────────────── Rooms ────────────────────────────── */

export async function saveRoom(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name", 120);
  const fieldErrors: Record<string, string> = {};

  const basePrice = num(fd, "basePrice", -1);
  const weekendPrice = optionalNum(fd, "weekendPrice");
  const maxGuests = num(fd, "maxGuests", 0);

  if (!name) fieldErrors.name = "Name is required.";
  if (basePrice < 0) fieldErrors.basePrice = "Enter a valid price.";
  if (weekendPrice !== null && weekendPrice < 0) fieldErrors.weekendPrice = "Enter a valid price or leave empty.";
  if (!Number.isInteger(maxGuests) || maxGuests < 1) fieldErrors.maxGuests = "At least 1 guest.";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors };

  const result = await updateDb((db) => {
    let slug = slugify(str(fd, "slug") || name) || "room";
    const taken = (s: string) => db.rooms.some((r) => r.slug === s && r.id !== id);
    if (taken(slug)) {
      let i = 2;
      while (taken(`${slug}-${i}`)) i++;
      slug = `${slug}-${i}`;
    }

    const data: Omit<Room, "id" | "order"> = {
      slug,
      name,
      shortDescription: str(fd, "shortDescription", 300),
      description: str(fd, "description", 5000),
      basePrice,
      weekendPrice,
      maxGuests,
      beds: str(fd, "beds", 120),
      size: num(fd, "size", 0),
      amenities: lines(fd, "amenities"),
      images: all(fd, "images"),
      featured: bool(fd, "featured"),
      active: bool(fd, "active"),
    };

    if (id) {
      const room = db.rooms.find((r) => r.id === id);
      if (!room) return { error: "Room not found." };
      Object.assign(room, data);
    } else {
      const order = Math.max(0, ...db.rooms.map((r) => r.order)) + 1;
      db.rooms.push({ id: newId("room"), order, ...data });
    }
    return { ok: true };
  });

  if ("error" in result) return { error: result.error };
  refresh();
  redirect("/admin/rooms");
}

export async function deleteRoom(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.rooms = db.rooms.filter((r) => r.id !== id);
    // Keep completed stays for your records; drop every other reservation for this room.
    db.reservations = db.reservations.filter((r) => r.roomId !== id || r.status === "completed");
  });
  refresh();
}

export async function toggleRoom(id: string, field: "active" | "featured") {
  await requireAdmin();
  await updateDb((db) => {
    const room = db.rooms.find((r) => r.id === id);
    if (room) room[field] = !room[field];
  });
  refresh();
}

export async function moveRoom(id: string, dir: -1 | 1) {
  await requireAdmin();
  await updateDb((db) => {
    const sorted = [...db.rooms].sort((a, b) => a.order - b.order);
    const i = sorted.findIndex((r) => r.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= sorted.length) return;
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    sorted.forEach((r, idx) => (r.order = idx + 1));
  });
  refresh();
}

/* ─────────────────────────── Reservations ─────────────────────────── */

const STATUSES: ReservationStatus[] = ["pending", "confirmed", "cancelled", "completed"];

export async function saveReservation(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const guestName = str(fd, "guestName", 120);
  const email = str(fd, "email", 200);
  const status = str(fd, "status") as ReservationStatus;
  if (!guestName) return { error: "Guest name is required.", fieldErrors: { guestName: "Required" } };
  if (email && !EMAIL.test(email)) return { error: "Invalid email.", fieldErrors: { email: "Invalid email" } };
  if (!STATUSES.includes(status)) return { error: "Invalid status." };

  const result = await updateDb((db) => {
    const stay = {
      roomId: str(fd, "roomId"),
      checkIn: str(fd, "checkIn"),
      checkOut: str(fd, "checkOut"),
      guests: num(fd, "guests"),
    };
    // Cancelled / completed reservations don't need the room to be free.
    if (BLOCKING_STATUSES.includes(status)) {
      const v = validateStay(db, { ...stay, excludeId: id || undefined, admin: true });
      if ("error" in v) return v;
    } else if (!isIsoDate(stay.checkIn) || !isIsoDate(stay.checkOut) || stay.checkOut <= stay.checkIn) {
      return { error: "Please enter valid dates." };
    }
    const room = db.rooms.find((r) => r.id === stay.roomId);
    if (!room) return { error: "Please choose a room." };

    const manualTotal = optionalNum(fd, "total");
    const total = manualTotal ?? quoteStay(room, db.pricing, stay.checkIn, stay.checkOut).total;
    const fields = {
      ...stay,
      guestName,
      email,
      phone: str(fd, "phone", 40),
      notes: str(fd, "notes", 2000),
      status,
      total,
    };

    if (id) {
      const res = db.reservations.find((r) => r.id === id);
      if (!res) return { error: "Reservation not found." };
      Object.assign(res, fields);
    } else {
      db.reservations.push({
        id: newId("res"),
        reference: generateReference(db),
        source: "admin",
        createdAt: new Date().toISOString(),
        ...fields,
      });
    }
    return { ok: true };
  });

  if ("error" in result) return { error: result.error };
  refresh();
  redirect("/admin/reservations");
}

export async function setReservationStatus(id: string, status: ReservationStatus): Promise<ActionState> {
  await requireAdmin();
  if (!STATUSES.includes(status)) return { error: "Invalid status." };
  const result = await updateDb((db) => {
    const res = db.reservations.find((r) => r.id === id);
    if (!res) return { error: "Reservation not found." };
    if (
      BLOCKING_STATUSES.includes(status) &&
      !BLOCKING_STATUSES.includes(res.status) &&
      !isRoomAvailable(db, res.roomId, res.checkIn, res.checkOut, res.id)
    ) {
      return { error: "The room has been booked by someone else for these dates." };
    }
    res.status = status;
    return { ok: true };
  });
  refresh();
  return result;
}

export async function deleteReservation(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.reservations = db.reservations.filter((r) => r.id !== id);
  });
  refresh();
}

/* ───────────────────────────── Pricing ───────────────────────────── */

export async function saveRoomPrices(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  await updateDb((db) => {
    for (const room of db.rooms) {
      const base = optionalNum(fd, `base_${room.id}`);
      if (base !== null && base >= 0) room.basePrice = base;
      if (fd.has(`weekend_${room.id}`)) {
        const w = optionalNum(fd, `weekend_${room.id}`);
        room.weekendPrice = w !== null && w >= 0 ? w : null;
      }
    }
  });
  refresh();
  return { ok: true, message: "Room prices saved." };
}

export async function savePricingSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const currency = str(fd, "currency").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) return { error: "Currency must be a 3-letter code like USD or EUR." };
  try {
    new Intl.NumberFormat("en", { style: "currency", currency });
  } catch {
    return { error: `Unknown currency code “${currency}”.` };
  }
  await updateDb((db) => {
    db.pricing.currency = currency;
    db.pricing.cleaningFee = Math.max(0, num(fd, "cleaningFee"));
    db.pricing.taxPercent = Math.min(100, Math.max(0, num(fd, "taxPercent")));
    db.pricing.minNights = Math.max(1, Math.round(num(fd, "minNights", 1)));
  });
  refresh();
  return { ok: true, message: "Fees & rules saved." };
}

export async function saveSeason(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name", 80);
  const startDate = str(fd, "startDate");
  const endDate = str(fd, "endDate");
  const adjustment = num(fd, "adjustment", NaN);
  if (!name) return { error: "Give the season a name." };
  if (!isIsoDate(startDate) || !isIsoDate(endDate) || endDate < startDate)
    return { error: "Enter a valid date range." };
  if (!Number.isFinite(adjustment) || adjustment <= -100 || adjustment > 500)
    return { error: "Adjustment must be between -99% and +500%." };

  await updateDb((db) => {
    const season = { id: id || newId("season"), name, startDate, endDate, adjustment };
    const i = db.pricing.seasonalRates.findIndex((s) => s.id === id);
    if (i >= 0) db.pricing.seasonalRates[i] = season;
    else db.pricing.seasonalRates.push(season);
    db.pricing.seasonalRates.sort((a, b) => a.startDate.localeCompare(b.startDate));
  });
  refresh();
  return { ok: true, message: id ? "Season updated." : "Season added." };
}

export async function deleteSeason(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.pricing.seasonalRates = db.pricing.seasonalRates.filter((s) => s.id !== id);
  });
  refresh();
}

/* ───────────────────────────── Gallery ───────────────────────────── */

export async function addGalleryImages(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const caption = str(fd, "caption", 200);
  const category = str(fd, "category", 60) || "General";
  const urls = all(fd, "images");
  if (!urls.length) return { error: "Add at least one image (upload or URL)." };

  await updateDb((db) => {
    for (const src of urls) db.gallery.push({ id: newId("img"), src, caption, category });
  });
  refresh();
  return { ok: true, message: `${urls.length} image${urls.length > 1 ? "s" : ""} added.` };
}

export async function updateGalleryImage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  await updateDb((db) => {
    const img = db.gallery.find((g) => g.id === id);
    if (!img) return;
    img.caption = str(fd, "caption", 200);
    img.category = str(fd, "category", 60) || "General";
  });
  refresh();
  return { ok: true, message: "Saved." };
}

export async function deleteGalleryImage(id: string) {
  await requireAdmin();
  const src = await updateDb((db) => {
    const img = db.gallery.find((g) => g.id === id);
    db.gallery = db.gallery.filter((g) => g.id !== id);
    if (!img) return null;
    const stillUsed =
      db.gallery.some((g) => g.src === img.src) ||
      db.rooms.some((r) => r.images.includes(img.src)) ||
      db.settings.heroImage === img.src ||
      db.settings.aboutImage === img.src;
    return stillUsed ? null : img.src;
  });
  if (src) await removeUpload(src);
  refresh();
}

export async function moveGalleryImage(id: string, dir: -1 | 1) {
  await requireAdmin();
  await updateDb((db) => {
    const i = db.gallery.findIndex((g) => g.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= db.gallery.length) return;
    [db.gallery[i], db.gallery[j]] = [db.gallery[j], db.gallery[i]];
  });
  refresh();
}

/* ───────────────────────────── Content ───────────────────────────── */

export async function saveHomeContent(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  await updateDb((db) => {
    const s = db.settings;
    s.heroTitle = str(fd, "heroTitle", 200);
    s.heroSubtitle = str(fd, "heroSubtitle", 600);
    s.heroImage = all(fd, "heroImage")[0] ?? "";
    s.aboutTitle = str(fd, "aboutTitle", 200);
    s.aboutText = str(fd, "aboutText", 5000);
    s.aboutImage = all(fd, "aboutImage")[0] ?? "";
    s.amenities = lines(fd, "amenities");
  });
  refresh();
  return { ok: true, message: "Homepage content saved." };
}

export async function saveTestimonial(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name", 120);
  const text = str(fd, "text", 1000);
  if (!name || !text) return { error: "Name and review text are required." };
  const t = {
    id: id || newId("t"),
    name,
    text,
    location: str(fd, "location", 120),
    rating: Math.min(5, Math.max(1, Math.round(num(fd, "rating", 5)))),
  };
  await updateDb((db) => {
    const i = db.testimonials.findIndex((x) => x.id === id);
    if (i >= 0) db.testimonials[i] = t;
    else db.testimonials.push(t);
  });
  refresh();
  return { ok: true, message: id ? "Review updated." : "Review added." };
}

export async function deleteTestimonial(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.testimonials = db.testimonials.filter((t) => t.id !== id);
  });
  refresh();
}

/* ───────────────────────────── Messages ───────────────────────────── */

export async function toggleMessageRead(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    const m = db.messages.find((x) => x.id === id);
    if (m) m.read = !m.read;
  });
  refresh();
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  await updateDb((db) => {
    db.messages = db.messages.filter((m) => m.id !== id);
  });
  refresh();
}

/* ───────────────────────────── Settings ───────────────────────────── */

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const siteName = str(fd, "siteName", 80);
  const email = str(fd, "email", 200);
  if (!siteName) return { error: "Business name is required." };
  if (email && !EMAIL.test(email)) return { error: "Invalid contact email." };
  await updateDb((db) => {
    const s = db.settings;
    s.siteName = siteName;
    s.tagline = str(fd, "tagline", 120);
    s.email = email;
    s.phone = str(fd, "phone", 60);
    s.address = str(fd, "address", 300);
    s.checkInTime = str(fd, "checkInTime", 10);
    s.checkOutTime = str(fd, "checkOutTime", 10);
    s.socials = { instagram: str(fd, "instagram", 300), facebook: str(fd, "facebook", 300) };
  });
  refresh();
  return { ok: true, message: "Settings saved." };
}

export async function saveTheme(theme: unknown, showThemePanel?: boolean): Promise<ActionState> {
  await requireAdmin();
  await updateDb((db) => {
    db.settings.theme = sanitizeTheme(theme, db.settings.theme);
    if (typeof showThemePanel === "boolean") db.settings.showThemePanel = showThemePanel;
  });
  refresh();
  return { ok: true, message: "Theme saved as the site default." };
}

export async function changeCredentials(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const current = str(fd, "currentPassword");
  const email = str(fd, "email", 200).toLowerCase();
  const next = str(fd, "newPassword");
  const confirm = str(fd, "confirmPassword");

  const db = await readDb();
  if (!(await verifyPassword(current, db.admin.passwordHash)))
    return { error: "Current password is incorrect.", fieldErrors: { currentPassword: "Incorrect password" } };
  if (!EMAIL.test(email)) return { error: "Enter a valid email.", fieldErrors: { email: "Invalid email" } };
  if (next && next.length < 8)
    return { error: "New password must be at least 8 characters.", fieldErrors: { newPassword: "Min. 8 characters" } };
  if (next !== confirm)
    return { error: "Passwords don't match.", fieldErrors: { confirmPassword: "Doesn't match" } };

  const passwordHash = next ? await hashPassword(next) : db.admin.passwordHash;
  await updateDb((d) => {
    d.admin = { email, passwordHash };
  });
  await createSession(email);
  return { ok: true, message: next ? "Login email and password updated." : "Login email updated." };
}

export async function resetDemoData() {
  await requireAdmin();
  await resetDb();
  refresh();
  redirect("/admin");
}
