import Link from "next/link";
import { saveRoom } from "@/lib/actions/admin";
import type { Room } from "@/lib/types";
import { ActionForm } from "./ActionForm";
import { Field } from "./Field";
import { ImageListInput } from "./ImageListInput";

export function RoomForm({ room, currency }: { room?: Room; currency: string }) {
  return (
    <ActionForm
      action={saveRoom}
      submitLabel={room ? "Save room" : "Create room"}
      className="space-y-6"
      footer={<Link href="/admin/rooms" className="btn-ghost">Cancel</Link>}
    >
      <input type="hidden" name="id" value={room?.id ?? ""} />

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Room name" name="name" required defaultValue={room?.name} placeholder="e.g. The Garden Suite" />
          <Field label="URL slug" name="slug" defaultValue={room?.slug} placeholder="auto-generated from name" hint="Used in the page address: /rooms/your-slug" />
        </div>
        <Field label="Short description" name="shortDescription" defaultValue={room?.shortDescription} hint="Shown on room cards." />
        <Field label="Full description" name="description">
          <textarea id="description" name="description" rows={6} defaultValue={room?.description} className="input" />
        </Field>
        <p className="-mt-2 text-xs text-muted">Leave an empty line between paragraphs.</p>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Capacity & pricing</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={`Price / night (${currency})`} name="basePrice" type="number" min={0} step="0.01" required defaultValue={room?.basePrice} />
          <Field label={`Weekend price (${currency})`} name="weekendPrice" type="number" min={0} step="0.01" defaultValue={room?.weekendPrice ?? ""} hint="Fri & Sat nights. Optional." />
          <Field label="Max guests" name="maxGuests" type="number" min={1} required defaultValue={room?.maxGuests ?? 2} />
          <Field label="Size (m²)" name="size" type="number" min={0} defaultValue={room?.size ?? ""} />
        </div>
        <Field label="Beds" name="beds" defaultValue={room?.beds} placeholder="e.g. 1 King + 1 Single" />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Photos</h2>
        <p className="text-sm text-muted">The first photo is used as the cover image.</p>
        <ImageListInput name="images" defaultValue={room?.images} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-sans text-base font-semibold">Amenities</h2>
        <textarea name="amenities" rows={6} defaultValue={room?.amenities.join("\n")} className="input font-mono text-xs" placeholder={"Free Wi‑Fi\nRain shower\nGarden view"} />
        <p className="text-xs text-muted">One amenity per line.</p>
      </section>

      <section className="card flex flex-wrap gap-6 p-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={room?.active ?? true} className="size-4 accent-[var(--primary)]" />
          Active — visible & bookable on the website
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={room?.featured ?? false} className="size-4 accent-[var(--primary)]" />
          Featured on the homepage
        </label>
      </section>
    </ActionForm>
  );
}
