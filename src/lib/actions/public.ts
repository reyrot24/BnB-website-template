"use server";

import { revalidatePath } from "next/cache";
import { generateReference } from "../availability";
import { validateStay } from "../booking";
import { newId, updateDb } from "../db";
import { EMAIL, num, str } from "../form";
import { quoteStay } from "../pricing";
import type { ActionState } from "../types";

export async function createBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const guestName = str(fd, "guestName", 120);
  const email = str(fd, "email", 200);
  if (!guestName) return { error: "Please enter your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };

  const result = await updateDb(async (db) => {
    const stay = {
      roomId: str(fd, "roomId"),
      checkIn: str(fd, "checkIn"),
      checkOut: str(fd, "checkOut"),
      guests: num(fd, "guests"),
    };
    const v = validateStay(db, stay);
    if ("error" in v) return v;

    const quote = quoteStay(v.room, db.pricing, stay.checkIn, stay.checkOut);
    const reference = generateReference(db);
    db.reservations.push({
      id: newId("res"),
      reference,
      ...stay,
      guestName,
      email,
      phone: str(fd, "phone", 40),
      notes: str(fd, "notes", 2000),
      status: "pending",
      total: quote.total,
      source: "website",
      createdAt: new Date().toISOString(),
    });
    return { reference };
  });

  if ("error" in result) return { error: result.error };
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `Thank you! Your request has been received. Your booking reference is ${result.reference}. We'll confirm by email shortly.`,
  };
}

export async function sendMessage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200);
  const body = str(fd, "body", 5000);
  if (!name) return { error: "Please enter your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (body.length < 5) return { error: "Please write a message." };

  await updateDb((db) => {
    db.messages.unshift({
      id: newId("msg"),
      name,
      email,
      subject: str(fd, "subject", 200) || "General enquiry",
      body,
      read: false,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Thanks for getting in touch — we'll reply as soon as we can." };
}
