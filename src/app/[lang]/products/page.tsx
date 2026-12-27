import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { Suspense } from "react";
import { Catalog, ProductGrid, type CatalogLabels } from "@/components/catalog";
import { isLocale, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BackButton } from "@/components/back-button";
import { getSiteData } from "@/lib/data";
import { cardLabels, toCard } from "@/lib/view";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.catalog.title,
    description: dict.catalog.intro,
    alternates: { languages: { ne: "/ne/products", en: "/en/products" } },
  };
}

export default async function ProductsPage() {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const data = await getSiteData();

  const products = data.products.map((p) => toCard(p, data, locale, dict));
  const categories = data.categories
    .filter((c) => data.products.some((p) => p.categoryId === c.id))
    .map((c) => ({ id: c.id, name: pick(c.name, locale) }));
  const brands = [...new Set(data.products.map((p) => p.brand).filter(Boolean))].sort();
  const branches = data.branches.map((b) => ({
    id: b.id,
    name: [pick(b.name, locale), pick(b.shop, locale)].filter(Boolean).join(" · "),
  }));

  const labels: CatalogLabels = {
    ...cardLabels(dict),
    search: dict.catalog.search,
    category: dict.catalog.category,
    brand: dict.catalog.brand,
    branch: dict.catalog.branch,
    allCategories: dict.catalog.allCategories,
    allBrands: dict.catalog.allBrands,
    allBranches: dict.catalog.allBranches,
    inStockOnly: dict.catalog.inStockOnly,
    resultsOne: dict.catalog.resultsOne,
    resultsOther: dict.catalog.resultsOther,
    noResults: dict.catalog.noResults,
    clearFilters: dict.catalog.clearFilters,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <BackButton fallback={`/${locale}`} label={dict.nav.back} />
      <h1 className="text-3xl font-bold text-brand-900 md:text-4xl">{dict.catalog.title}</h1>
      <p className="mb-6 mt-2 max-w-2xl text-lg text-muted">{dict.catalog.intro}</p>
      {/* The filters read the URL, so they render in the browser. The full list
          is the fallback, which is also what search engines see. */}
      <Suspense fallback={<ProductGrid products={products} labels={labels} />}>
        <Catalog
          products={products}
          categories={categories}
          brands={brands}
          branches={branches}
          labels={labels}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}
