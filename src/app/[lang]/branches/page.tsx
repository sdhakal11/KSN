import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { ArrowRight, Clock, ExternalLink, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { isLocale, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BackButton } from "@/components/back-button";
import { getSiteData } from "@/lib/data";
import { telHref, whatsappHref } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.branches.title,
    description: dict.branches.intro,
    alternates: { languages: { ne: "/ne/branches", en: "/en/branches" } },
  };
}

export default async function BranchesPage() {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { branches, products } = await getSiteData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <BackButton fallback={`/${locale}`} label={dict.nav.back} />
      <h1 className="text-3xl font-bold text-brand-900 md:text-4xl">{dict.branches.title}</h1>
      <p className="mb-8 mt-2 max-w-2xl text-lg text-muted">{dict.branches.intro}</p>

      <ul className="grid gap-8 md:grid-cols-2">
        {branches.map((b) => {
          const address = pick(b.address, locale);
          const inStock = products.filter((p) => p.stock[b.id] === "in" || p.stock[b.id] === "low").length;
          return (
            <li key={b.id} id={b.id} className="neu scroll-mt-32 rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-brand-800">{pick(b.name, locale)}</h2>
                  {pick(b.shop, locale) && <p className="font-semibold text-muted">{pick(b.shop, locale)}</p>}
                </div>
                {inStock > 0 && (
                  <span className="neu-inset-sm shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-stock-in">
                    {dict.branches.inStock(inStock)}
                  </span>
                )}
              </div>

              <dl className="mt-4 space-y-3">
                {address && (
                  <Row icon={<MapPin className="size-5" />} label={dict.branches.address}>
                    {address}
                  </Row>
                )}
                {b.hours && (
                  <Row icon={<Clock className="size-5" />} label={dict.branches.hours}>
                    {b.hours}
                  </Row>
                )}
                {b.phones.length > 0 && (
                  <Row icon={<Phone className="size-5" />} label={dict.branches.phone}>
                    <ul className="flex flex-wrap gap-2">
                      {b.phones.map((phone) => (
                        <li key={phone}>
                          <a
                            href={telHref(phone)}
                            className="neu-btn inline-block rounded-xl px-3 py-1.5 font-semibold text-brand-700"
                          >
                            {phone}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </Row>
                )}
              </dl>

              <div className="neu-inset-sm mt-6 flex flex-wrap gap-3 rounded-2xl p-3">
                <Link
                  href={`/${locale}/products?branch=${b.id}`}
                  className="inline-flex items-center gap-1.5 neu-primary rounded-xl px-4 py-2 font-semibold"
                >
                  {dict.branches.seeProducts}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href={`/${locale}/inquiry?branch=${b.id}`}
                  className="inline-flex items-center gap-1.5 neu-btn rounded-xl px-4 py-2 font-semibold text-brand-700"
                >
                  <Send className="size-4" aria-hidden="true" />
                  {dict.branches.inquire}
                </Link>
                {b.whatsapp && (
                  <a
                    href={whatsappHref(b.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 neu-btn rounded-xl px-4 py-2 font-semibold text-brand-700"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    {dict.branches.whatsapp}
                  </a>
                )}
                {b.mapUrl && (
                  <a
                    href={b.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 neu-btn rounded-xl px-4 py-2 font-semibold text-brand-700"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {dict.branches.openMap}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="neu-inset-sm grid size-10 shrink-0 place-items-center rounded-xl text-brand-600" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt className="text-sm font-semibold text-muted">{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}
