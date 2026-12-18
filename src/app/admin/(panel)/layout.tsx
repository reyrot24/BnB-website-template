import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ApplyTheme } from "@/components/theme/ApplyTheme";
import { requireAdmin } from "@/lib/auth";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const email = await requireAdmin();
  const db = await readDb();
  const counts = {
    pending: db.reservations.filter((r) => r.status === "pending").length,
    unread: db.messages.filter((m) => !m.read).length,
  };

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      <ApplyTheme theme={db.settings.theme} />
      <AdminSidebar siteName={db.settings.siteName} email={email} counts={counts} />
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}
