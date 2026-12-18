import { Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Field } from "@/components/admin/Field";
import { ImageListInput } from "@/components/admin/ImageListInput";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteTestimonial, saveHomeContent, saveTestimonial } from "@/lib/actions/admin";
import { readDb } from "@/lib/db";
import type { Testimonial } from "@/lib/types";

export default async function ContentPage() {
  const { settings, testimonials } = await readDb();

  return (
    <>
      <PageHeader title="Content" description="Edit the homepage texts, images and guest reviews." />

      <div className="space-y-8">
        <ActionForm action={saveHomeContent} submitLabel="Save homepage" className="space-y-6">
          <section className="card space-y-4 p-6">
            <h2 className="font-sans text-base font-semibold">Hero</h2>
            <Field label="Headline" name="heroTitle" defaultValue={settings.heroTitle} />
            <Field label="Intro text" name="heroSubtitle">
              <textarea id="heroSubtitle" name="heroSubtitle" rows={3} defaultValue={settings.heroSubtitle} className="input" />
            </Field>
            <div>
              <span className="label">Background image</span>
              <ImageListInput name="heroImage" single defaultValue={settings.heroImage ? [settings.heroImage] : []} />
            </div>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="font-sans text-base font-semibold">About section</h2>
            <Field label="Title" name="aboutTitle" defaultValue={settings.aboutTitle} />
            <Field label="Text" name="aboutText" hint="Leave an empty line between paragraphs.">
              <textarea id="aboutText" name="aboutText" rows={7} defaultValue={settings.aboutText} className="input" />
            </Field>
            <div>
              <span className="label">Image</span>
              <ImageListInput name="aboutImage" single defaultValue={settings.aboutImage ? [settings.aboutImage] : []} />
            </div>
          </section>

          <section className="card space-y-3 p-6">
            <h2 className="font-sans text-base font-semibold">Highlights strip</h2>
            <p className="text-sm text-muted">Shown under the hero. One per line.</p>
            <textarea name="amenities" rows={6} defaultValue={settings.amenities.join("\n")} className="input font-mono text-xs" />
          </section>
        </ActionForm>

        <section className="card p-6">
          <h2 className="font-sans text-base font-semibold">Guest reviews</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Shown on the homepage.</p>
          <div className="space-y-4">
            {testimonials.map((t) => (
              <div key={t.id} className="rounded-btn border border-border p-4">
                <TestimonialFields t={t} />
              </div>
            ))}
            <div className="rounded-btn border border-dashed border-border bg-background p-4">
              <h3 className="mb-3 font-sans text-sm font-semibold">Add a review</h3>
              <TestimonialFields />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function TestimonialFields({ t }: { t?: Testimonial }) {
  const p = t?.id ?? "new";
  return (
    <ActionForm
      action={saveTestimonial}
      resetOnSuccess={!t}
      submitLabel={t ? "Update" : "Add review"}
      className="space-y-3"
      footer={
        t && (
          <ConfirmButton action={deleteTestimonial.bind(null, t.id)} confirmLabel="Delete?" className="btn-ghost text-red-600">
            <Trash2 className="size-4" /> Delete
          </ConfirmButton>
        )
      }
    >
      <input type="hidden" name="id" value={t?.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px]">
        <Field label="Name" name="name" id={`${p}-name`} defaultValue={t?.name} required />
        <Field label="From" name="location" id={`${p}-loc`} defaultValue={t?.location} placeholder="City, Country" />
        <Field label="Rating" name="rating" id={`${p}-rating`}>
          <select id={`${p}-rating`} name="rating" defaultValue={t?.rating ?? 5} className="input">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
        </Field>
      </div>
      <textarea name="text" rows={2} defaultValue={t?.text} required placeholder="What did the guest say?" className="input" aria-label="Review text" />
    </ActionForm>
  );
}
