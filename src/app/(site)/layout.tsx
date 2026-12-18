import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ThemePanel } from "@/components/theme/ThemePanel";
import { getAdmin } from "@/lib/auth";
import { readDb } from "@/lib/db";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [{ settings }, admin] = await Promise.all([readDb(), getAdmin()]);

  return (
    <>
      <SiteHeader siteName={settings.siteName} tagline={settings.tagline} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      {(settings.showThemePanel || admin) && <ThemePanel siteTheme={settings.theme} isAdmin={Boolean(admin)} />}
    </>
  );
}
