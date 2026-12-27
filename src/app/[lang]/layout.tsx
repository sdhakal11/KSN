import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "../globals.css";
import { Suspense } from "react";
import { NavTracker } from "@/components/back-button";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.site.name, template: `%s | ${dict.site.name}` },
    description: dict.site.description,
    openGraph: { siteName: dict.site.name, locale: locale === "ne" ? "ne_NP" : "en_US", type: "website" },
    // Tells the Dark Reader extension to leave the site alone: its forced dark
    // colours break the neumorphic shadows and cause React hydration warnings.
    other: { "darkreader-lock": "on" },
    // Keeps search engines away from the preview (sample data) until launch.
    ...(process.env.KSN_NOINDEX === "1" && { robots: { index: false, follow: false } }),
  };
}

export const viewport: Viewport = {
  themeColor: "#1f5c34",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Suspense fallback={null}>
          <NavTracker />
        </Suspense>
        <Header locale={locale} dict={dict} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
