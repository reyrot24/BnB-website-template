import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-heading text-2xl font-semibold">{settings.siteName}</p>
          <p className="mt-1 text-xs tracking-[0.25em] text-muted uppercase">{settings.tagline}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{settings.heroSubtitle}</p>
          <div className="mt-5 flex gap-4 text-sm">
            {settings.socials.instagram && (
              <a href={settings.socials.instagram} target="_blank" rel="noreferrer" className="text-muted hover:text-primary">
                Instagram
              </a>
            )}
            {settings.socials.facebook && (
              <a href={settings.socials.facebook} target="_blank" rel="noreferrer" className="text-muted hover:text-primary">
                Facebook
              </a>
            )}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Explore</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/rooms" className="hover:text-primary">Rooms & rates</Link></li>
            <li><Link href="/gallery" className="hover:text-primary">Gallery</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Contact us</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Visit us</p>
          <ul className="space-y-2.5 text-sm text-muted">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" />{settings.address}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-primary" />{settings.phone}</li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-primary" />{settings.email}</li>
            <li className="flex gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
              Check-in {settings.checkInTime} · Check-out {settings.checkOutTime}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <Link href="/admin" className="hover:text-primary">Owner login</Link>
        </div>
      </div>
    </footer>
  );
}
