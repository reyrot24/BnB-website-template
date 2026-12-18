import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { Field } from "@/components/admin/Field";
import { ImageListInput } from "@/components/admin/ImageListInput";
import { PageHeader } from "@/components/admin/PageHeader";
import { ActionButton, ConfirmButton } from "@/components/ui/ConfirmButton";
import { SafeImage } from "@/components/ui/SafeImage";
import { addGalleryImages, deleteGalleryImage, moveGalleryImage, updateGalleryImage } from "@/lib/actions/admin";
import { readDb } from "@/lib/db";

export default async function AdminGalleryPage() {
  const { gallery } = await readDb();
  const categories = [...new Set(gallery.map((g) => g.category))];

  return (
    <>
      <PageHeader title="Gallery" description={`${gallery.length} photos shown on the public gallery page.`} />

      <section className="card mb-8 p-6">
        <h2 className="mb-4 font-sans text-base font-semibold">Add photos</h2>
        <ActionForm action={addGalleryImages} resetOnSuccess submitLabel="Add to gallery">
          <ImageListInput name="images" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Caption" name="caption" placeholder="Optional" />
            <Field label="Category" name="category" placeholder="e.g. Rooms, Breakfast, Views" list="gallery-categories" />
          </div>
          <datalist id="gallery-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </ActionForm>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gallery.map((img, i) => (
          <div key={img.id} className="card overflow-hidden">
            <div className="relative aspect-[4/3]">
              <SafeImage src={img.src} alt={img.caption} className="size-full object-cover" />
              <div className="absolute top-2 right-2 flex gap-1 rounded-btn bg-black/50 p-1 text-white backdrop-blur">
                <ActionButton action={moveGalleryImage.bind(null, img.id, -1)} className="rounded p-1.5 hover:bg-white/20 disabled:opacity-40" title="Move earlier">
                  <ArrowLeft className={`size-4 ${i === 0 ? "opacity-40" : ""}`} />
                </ActionButton>
                <ActionButton action={moveGalleryImage.bind(null, img.id, 1)} className="rounded p-1.5 hover:bg-white/20" title="Move later">
                  <ArrowRight className={`size-4 ${i === gallery.length - 1 ? "opacity-40" : ""}`} />
                </ActionButton>
                <ConfirmButton action={deleteGalleryImage.bind(null, img.id)} confirmLabel="Delete?" className="rounded p-1.5 hover:bg-red-600" title="Delete">
                  <Trash2 className="size-4" />
                </ConfirmButton>
              </div>
            </div>
            <ActionForm action={updateGalleryImage} className="space-y-2 p-3" submitLabel="Save">
              <input type="hidden" name="id" value={img.id} />
              <input name="caption" defaultValue={img.caption} placeholder="Caption" className="input" aria-label="Caption" />
              <input name="category" defaultValue={img.category} placeholder="Category" className="input" list="gallery-categories" aria-label="Category" />
            </ActionForm>
          </div>
        ))}
      </div>
    </>
  );
}
