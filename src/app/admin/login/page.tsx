import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdmin()) redirect("/admin");
  const [{ settings }, sp] = await Promise.all([readDb(), searchParams]);
  const next = typeof sp.next === "string" ? sp.next : "";

  return (
    <div className="flex flex-1 items-center justify-center bg-primary/5 px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-heading text-3xl font-semibold">{settings.siteName}</p>
          <p className="mt-1 text-sm text-muted">Sign in to manage your B&amp;B</p>
        </div>
        <LoginForm next={next} />
        {process.env.NODE_ENV !== "production" && (
          <p className="mt-6 rounded-btn border border-dashed border-border bg-surface p-3 text-center text-xs text-muted">
            Demo login: <strong>admin@example.com</strong> / <strong>admin123</strong>
            <br />
            Change it in Settings → Account.
          </p>
        )}
      </div>
    </div>
  );
}
