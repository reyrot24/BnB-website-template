"use client";

import {
  BedDouble,
  CalendarDays,
  CalendarRange,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PenSquare,
  Settings,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/actions/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarDays, badge: "pending" as const },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/admin/rooms", label: "Rooms", icon: BedDouble },
  { href: "/admin/pricing", label: "Pricing", icon: Tag },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/content", label: "Content", icon: PenSquare },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: "unread" as const },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({
  siteName,
  email,
  counts,
}: {
  siteName: string;
  email: string;
  counts: { pending: number; unread: number };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 p-3">
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const n = badge ? counts[badge] : 0;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-btn px-3 py-2 text-sm transition ${
              isActive(href) ? "bg-primary text-primary-foreground" : "text-muted hover:bg-foreground/5 hover:text-foreground"
            }`}
          >
            <Icon className="size-4" />
            <span className="flex-1">{label}</span>
            {n > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isActive(href) ? "bg-primary-foreground/20" : "bg-accent/20 text-foreground"
                }`}
              >
                {n}
              </span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto space-y-0.5 border-t border-border pt-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-btn px-3 py-2 text-sm text-muted hover:bg-foreground/5 hover:text-foreground">
          <ExternalLink className="size-4" /> View website
        </Link>
        <form action={logout}>
          <button type="submit" className="flex w-full items-center gap-3 rounded-btn px-3 py-2 text-sm text-muted hover:bg-foreground/5 hover:text-foreground">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-muted" title={email}>{email}</p>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <span className="font-heading font-semibold">{siteName} · Admin</span>
        <button type="button" onClick={() => setOpen(true)} className="btn-ghost p-2" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col bg-surface shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="font-heading font-semibold">{siteName}</span>
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost p-2" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="border-b border-border px-6 py-5">
          <p className="font-heading text-lg leading-tight font-semibold">{siteName}</p>
          <p className="text-xs text-muted">Admin dashboard</p>
        </div>
        {nav}
      </aside>
    </>
  );
}
