import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import { pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getSiteData } from "@/lib/data";
import { formatNumber, telHref } from "@/lib/format";
import { site } from "@/lib/site";
import { Logo } from "./logo";

export async function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { branches } = await getSiteData();

  return (
    <footer className="mt-20 rounded-t-[2.5rem] bg-brand-800 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_2fr]">
        <div className="space-y-4">
          <Logo name={dict.site.name} tone="dark" />
          <p className="max-w-sm text-sm text-brand-100/80">{dict.site.description}</p>
          <a href={`mailto:${site.email}`} className="flex items-center gap-2 text-sm hover:text-white">
            <Mail className="size-4" aria-hidden="true" />
            {site.email}
          </a>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-harvest-400">
            {dict.nav.branches}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((b) => (
              <li key={b.id} className="neu-dark-inset rounded-2xl px-4 py-3">
                <Link href={`/${locale}/branches#${b.id}`} className="font-semibold text-white hover:underline">
                  {pick(b.name, locale)}
                </Link>
                {pick(b.shop, locale) && <p className="text-xs text-brand-200">{pick(b.shop, locale)}</p>}
                {b.phones[0] && (
                  <a
                    href={telHref(b.phones[0])}
                    className="mt-0.5 flex items-center gap-1.5 text-sm text-brand-100/80 hover:text-white"
                  >
                    <Phone className="size-3.5" aria-hidden="true" />
                    {b.phones[0]}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-brand-100/70">
          © <Year locale={locale} /> {dict.site.name}. {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}

async function Year({ locale }: { locale: Locale }) {
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();
  return <>{locale === "ne" ? formatNumber(year, locale).replace(",", "") : year}</>;
}
