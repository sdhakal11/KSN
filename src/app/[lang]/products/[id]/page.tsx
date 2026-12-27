import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { Suspense } from "react";
import { Info, MessageCircle, Phone, Send } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { ProductImage, StockBadge } from "@/components/product-bits";
import { isLocale, pick, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProduct, getSiteData } from "@/lib/data";
import { imageUrl, telHref, whatsappHref } from "@/lib/format";
import type { StockStatus } from "@/lib/types";
import { priceText } from "@/lib/view";

export async function generateStaticParams() {
  const { products } = await getSiteData();
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[id]">): Promise<Metadata> {
  const { lang: locale, id } = await params;
  if (!isLocale(locale)) return {};
  const product = await getProduct(id);
  if (!product) return {};
  const description = pick(product.description, locale) || getDictionary(locale).site.description;
  const photo = product.photos[0] ? imageUrl(product.photos[0], 1200) : undefined;
  return {
    title: pick(product.name, locale),
    description,
    alternates: { languages: { ne: `/ne/products/${id}`, en: `/en/products/${id}` } },
    openGraph: photo ? { images: [photo] } : undefined,
  };
}

export default async function ProductPage(props: PageProps<"/[lang]/products/[id]">) {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <BackButton fallback={`/${locale}/products`} label={dict.nav.back} />
      <Suspense fallback={<div className="neu-inset h-96 animate-pulse rounded-3xl" />}>
        <ProductDetails params={props.params} locale={locale} />
      </Suspense>
    </div>
  );
}

const statusOrder: Record<StockStatus, number> = { in: 0, low: 1, out: 2 };

async function ProductDetails({
  params,
  locale,
}: {
  params: PageProps<"/[lang]/products/[id]">["params"];
  locale: Locale;
}) {
  const { id } = await params;
  const dict = getDictionary(locale);
  const data = await getSiteData();
  const product = data.products.find((p) => p.id === id);
  if (!product) notFound();

  const name = pick(product.name, locale);
  const description = pick(product.description, locale);
  const category = data.categories.find((c) => c.id === product.categoryId);
  const price = priceText(product.price, locale, dict);
  const [mainPhoto, ...morePhotos] = product.photos;

  const availability = data.branches
    .filter((b) => product.stock[b.id])
    .map((b) => ({ branch: b, status: product.stock[b.id] }))
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  return (
    <article className="grid gap-10 lg:grid-cols-2">
      <div className="neu h-fit space-y-4 rounded-[2rem] p-4">
        <ProductImage
          src={mainPhoto ? imageUrl(mainPhoto, 1200) : null}
          alt={name}
          categoryId={product.categoryId}
          placeholder={dict.product.noPhoto}
          className="aspect-[4/3] w-full rounded-3xl"
          eager
        />
        {morePhotos.length > 0 && (
          <ul className="grid grid-cols-4 gap-2">
            {morePhotos.map((photo, i) => (
              <li key={photo}>
                <a href={imageUrl(photo, 1600)} target="_blank" rel="noopener noreferrer">
                  <ProductImage
                    src={imageUrl(photo, 300)}
                    alt={`${name} ${i + 2}`}
                    categoryId={product.categoryId}
                    placeholder=""
                    className="aspect-square w-full rounded-xl"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            {[category && pick(category.name, locale), product.brand].filter(Boolean).join(" · ")}
          </p>
          <h1 className="mt-1 text-3xl font-bold leading-tight text-ink md:text-4xl">{name}</h1>
        </div>

        <div className="neu rounded-3xl p-6">
          {price.value ? (
            <>
              <p className="font-semibold text-harvest-700">{price.label}</p>
              <p className="text-3xl font-bold text-brand-800">{price.value}</p>
            </>
          ) : (
            <p className="text-2xl font-bold text-ink">{price.label}</p>
          )}
          <p className="mt-2 flex gap-1.5 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {dict.product.priceNote}
          </p>
          <Link
            href={`/${locale}/inquiry?product=${product.id}`}
            className="neu-accent mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-bold"
          >
            <Send className="size-4" aria-hidden="true" />
            {dict.product.inquire}
          </Link>
        </div>

        {description && <p className="text-lg text-ink">{description}</p>}

        <section>
          <h2 className="mb-1 text-xl font-bold text-brand-900">{dict.product.availability}</h2>
          <p className="mb-3 text-sm text-muted">{dict.product.availabilityNote}</p>
          {availability.length ? (
            <ul className="space-y-4">
              {availability.map(({ branch, status }) => (
                <li key={branch.id} className="neu flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                  <div className="space-y-1">
                    <Link href={`/${locale}/branches#${branch.id}`} className="block font-bold hover:text-brand-700">
                      {pick(branch.name, locale)}
                      {pick(branch.shop, locale) && (
                        <span className="block text-sm font-semibold text-muted">{pick(branch.shop, locale)}</span>
                      )}
                    </Link>
                    <div>
                      <StockBadge status={status} label={dict.stock[status]} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {branch.phones[0] && (
                      <a
                        href={telHref(branch.phones[0])}
                        className="inline-flex items-center gap-1.5 neu-primary rounded-xl px-4 py-2 font-semibold"
                      >
                        <Phone className="size-4" aria-hidden="true" />
                        {dict.product.call}
                      </a>
                    )}
                    {branch.whatsapp && (
                      <a
                        href={whatsappHref(branch.whatsapp, dict.product.whatsappMessage(name))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 neu-btn rounded-xl px-4 py-2 font-semibold text-brand-700"
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        {dict.product.whatsapp}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="neu-inset rounded-2xl p-5">
              {dict.product.notSoldAnywhere}{" "}
              <Link href={`/${locale}/branches`} className="font-semibold text-brand-700 underline">
                {dict.nav.branches}
              </Link>
            </p>
          )}
        </section>

        {product.specs.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-bold text-brand-900">{dict.product.specs}</h2>
            <dl className="neu-inset divide-y divide-line overflow-hidden rounded-2xl">
              {product.specs.map((spec, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-5 py-3">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className="font-semibold">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </article>
  );
}
