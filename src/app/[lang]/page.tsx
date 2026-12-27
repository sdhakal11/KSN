import Link from "next/link";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { ArrowRight, MapPin, Phone, ShieldCheck, Store, Tractor, Wrench } from "lucide-react";
import { CategoryIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-bits";
import { isLocale, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSiteData } from "@/lib/data";
import { telHref } from "@/lib/format";
import { cardLabels, toCard } from "@/lib/view";

const whyIcons = [Tractor, Wrench, MapPin, ShieldCheck];

export default async function HomePage() {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const data = await getSiteData();

  const featured = data.products.filter((p) => p.featured);
  const pool = featured.length ? featured : data.products;
  // Show 4 or 8 so the desktop grid has no half-empty row.
  const shown = pool.slice(0, pool.length >= 8 ? 8 : Math.min(pool.length, 4));
  const labels = cardLabels(dict);
  // Branches with a phone number first; the hero card shows up to 6.
  const quickBranches = [...data.branches].sort((a, b) => Number(!a.phones.length) - Number(!b.phones.length)).slice(0, 6);
  const stats = [
    { icon: Store, text: dict.home.statBranches(data.branches.length) },
    { icon: Tractor, text: dict.home.statProducts(data.products.length) },
    { icon: Wrench, text: dict.home.statService },
  ];

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-8 md:pt-12">
        <div className="neu-lg relative grid gap-10 overflow-hidden rounded-[2.5rem] p-6 sm:p-10 md:grid-cols-[1.3fr_1fr] md:p-12">
          {/* Decorative embossed ring behind the text */}
          <div
            className="neu-inset pointer-events-none absolute -left-24 -top-24 size-72 rounded-full opacity-60"
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-center">
            <p className="neu-inset-sm mb-5 inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold text-brand-700">
              <MapPin className="size-4" aria-hidden="true" />
              {dict.home.location}
            </p>
            <h1 className="text-4xl font-bold leading-tight text-balance text-brand-900 md:text-5xl">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted">{dict.home.heroText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={`/${locale}/products`}
                className="neu-accent inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-lg font-bold"
              >
                {dict.home.browseProducts}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/branches`}
                className="neu-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-lg font-semibold text-brand-800"
              >
                <MapPin className="size-5" aria-hidden="true" />
                {dict.home.findBranch}
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-3">
              {stats.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="neu-inset-sm inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-ink"
                >
                  <Icon className="size-4 text-brand-600" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="neu relative rounded-[2rem] p-5 sm:p-6">
            <h2 className="text-xl font-bold text-brand-800">{dict.home.branchesTitle}</h2>
            <p className="mb-4 text-sm text-muted">{dict.home.branchesText}</p>
            <ul className="space-y-3">
              {quickBranches.map((b) => (
                <li
                  key={b.id}
                  className="neu-inset-sm flex items-center justify-between gap-3 rounded-2xl py-2 pl-4 pr-2"
                >
                  <Link href={`/${locale}/branches#${b.id}`} className="leading-tight hover:text-brand-700">
                    <span className="block font-semibold">{pick(b.name, locale)}</span>
                    {pick(b.shop, locale) && <span className="block text-xs text-muted">{pick(b.shop, locale)}</span>}
                  </Link>
                  {b.phones[0] && (
                    <a
                      href={telHref(b.phones[0])}
                      className="neu-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold"
                    >
                      <Phone className="size-4" aria-hidden="true" />
                      {dict.product.call}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            {data.branches.length > quickBranches.length && (
              <Link
                href={`/${locale}/branches`}
                className="neu-btn mt-4 flex items-center justify-center gap-1 rounded-xl py-2 text-sm font-semibold text-brand-700"
              >
                {dict.home.allBranches(data.branches.length)}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="mb-7 text-2xl font-bold text-brand-900 md:text-3xl">{dict.home.categoriesTitle}</h2>
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {data.categories.map((c) => {
            const count = data.products.filter((p) => p.categoryId === c.id).length;
            if (!count) return null;
            return (
              <li key={c.id}>
                <Link
                  href={`/${locale}/products?category=${c.id}`}
                  className="neu-btn flex h-full flex-col items-center gap-3 rounded-3xl p-5 text-center"
                >
                  <span className="neu-inset grid size-16 place-items-center rounded-full text-harvest-700">
                    <CategoryIcon id={c.id} className="size-8" />
                  </span>
                  <span className="font-bold leading-tight text-ink">{pick(c.name, locale)}</span>
                  <span className="text-sm text-muted">{dict.catalog.results(count)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {shown.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <div className="mb-7 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold text-brand-900 md:text-3xl">{dict.home.featuredTitle}</h2>
            <Link
              href={`/${locale}/products`}
              className="neu-btn hidden shrink-0 items-center gap-1 rounded-xl px-4 py-2 font-semibold text-brand-700 sm:inline-flex"
            >
              {dict.home.viewAll}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={toCard(p, data, locale, dict)} labels={labels} />
              </li>
            ))}
          </ul>
          <Link
            href={`/${locale}/products`}
            className="neu-btn mt-8 flex items-center justify-center gap-1 rounded-2xl py-3 font-semibold text-brand-700 sm:hidden"
          >
            {dict.home.viewAll}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="mb-7 text-2xl font-bold text-brand-900 md:text-3xl">{dict.home.whyTitle}</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dict.home.why.map((item, i) => {
            const Icon = whyIcons[i] ?? ShieldCheck;
            return (
              <li key={item.title} className="neu rounded-3xl p-6">
                <span className="neu-inset mb-4 grid size-14 place-items-center rounded-2xl text-brand-600">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-muted">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
