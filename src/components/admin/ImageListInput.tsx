"use client";

import { ArrowLeft, ImagePlus, Link2, Loader2, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { uploadImage } from "@/lib/actions/admin";

/**
 * Manage a list of image URLs inside a form. Images can be uploaded from the
 * computer (stored in data/uploads) or added by URL. Each URL is submitted as a
 * hidden input with the given `name`.
 */
export function ImageListInput({
  name,
  defaultValue = [],
  single = false,
}: {
  name: string;
  defaultValue?: string[];
  single?: boolean;
}) {
  const [images, setImages] = useState<string[]>(defaultValue);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const add = (src: string) => setImages((list) => (single ? [src] : [...list, src]));

  function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    start(async () => {
      for (const file of Array.from(single ? [files[0]] : files)) {
        const fd = new FormData();
        fd.set("file", file);
        const res = await uploadImage(fd);
        if (res.url) add(res.url);
        else setError(res.error ?? "Upload failed.");
      }
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  function addUrl() {
    const v = url.trim();
    if (!/^(https?:\/\/|\/)/.test(v)) return setError("Enter a full image URL starting with https://");
    setError(null);
    add(v);
    setUrl("");
  }

  return (
    <div className="space-y-3">
      {images.map((src, i) => (
        <input key={`${src}-${i}`} type="hidden" name={name} value={src} />
      ))}

      {images.length > 0 && (
        <div className={single ? "max-w-sm" : "grid grid-cols-2 gap-3 sm:grid-cols-4"}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="group relative aspect-[4/3] overflow-hidden rounded-btn border border-border">
              <SafeImage src={src} alt="" className="size-full object-cover" />
              {!single && i === 0 && (
                <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">Cover</span>
              )}
              <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                {!single && i > 0 && (
                  <button
                    type="button"
                    title="Move left"
                    onClick={() => setImages((l) => { const c = [...l]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c; })}
                    className="rounded bg-black/60 p-1 text-white hover:bg-black/80"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  title="Remove"
                  onClick={() => setImages((l) => l.filter((_, j) => j !== i))}
                  className="rounded bg-black/60 p-1 text-white hover:bg-red-600"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-outline">
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {uploading ? "Uploading…" : single && images.length ? "Replace image" : "Upload"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple={!single} hidden onChange={(e) => onFiles(e.target.files)} />
        <div className="flex min-w-0 flex-1 gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="…or paste an image URL"
            className="input min-w-0"
          />
          <button type="button" onClick={addUrl} className="btn-outline" disabled={!url.trim()}>
            <Link2 className="size-4" /> Add
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
