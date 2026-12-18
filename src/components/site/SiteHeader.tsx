"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ siteName, tagline }: { siteName: string; tagline: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex flex-col leading-none" onClick={() => setOpen(false)}>
          <span className="font-heading text-xl font-semibold text-foreground">{siteName}</span>
          <span className="text-[10px] tracking-[0.25em] text-muted uppercase">{tagline}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-btn px-3 py-2 text-sm transition ${
                isActive(item.href) ? "font-medium text-primary" : "text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/rooms" className="btn-primary ml-3">
            Book your stay
          </Link>
        </nav>

        <button
          type="button"
          className="btn-ghost p-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-border bg-background px-4 py-3 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block rounded-btn px-3 py-2.5 ${isActive(item.href) ? "bg-primary/10 text-primary" : "text-foreground"}`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/rooms" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
            Book your stay
          </Link>
        </nav>
      )}
    </header>
  );
}
