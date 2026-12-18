"use client";

import { ImageOff } from "lucide-react";
import { useState, type ImgHTMLAttributes } from "react";

/**
 * Plain <img> with a themed fallback when the source fails to load.
 * (We use <img> rather than next/image so any external URL works without config.)
 */
export function SafeImage({ src, alt, className = "", ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-primary/20 via-accent/20 to-primary/5 text-primary/50 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="size-8" />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} onError={() => setFailedSrc(src)} {...rest} />;
}
