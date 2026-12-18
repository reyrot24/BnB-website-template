import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Inter, Lora, Montserrat, Playfair_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { getAdmin } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { themePreviewScript, themeToCssVars } from "@/lib/theme";
import "./globals.css";

// Every font the theme panel can choose from. Only the ones in use get downloaded by the browser.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], preload: false });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], preload: false });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const dmsans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"], preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], preload: false });

const fontVars = [playfair, cormorant, lora, inter, dmsans, montserrat].map((f) => f.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await readDb();
  return {
    title: { default: `${settings.siteName} — ${settings.tagline}`, template: `%s · ${settings.siteName}` },
    description: settings.heroSubtitle,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [{ settings }, admin] = await Promise.all([readDb(), getAdmin()]);
  // Previews only apply while the colour panel is available.
  const allowPreview = settings.showThemePanel || Boolean(admin);

  return (
    <html
      lang="en"
      className={`${fontVars} h-full antialiased`}
      style={themeToCssVars(settings.theme) as CSSProperties}
      suppressHydrationWarning
    >
      <head>
        {/* Applies an unsaved colour-panel preview before first paint. */}
        {allowPreview && <script dangerouslySetInnerHTML={{ __html: themePreviewScript() }} />}
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
