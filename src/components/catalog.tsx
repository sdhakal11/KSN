"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { ProductCard, type CardLabels, type CardProduct } from "./product-bits";

type Option = { id: string; name: string };

export type CatalogLabels = CardLabels & {
  search: string;
  category: string;
  brand: string;
  branch: string;
  allCategories: string;
  allBrands: string;
  allBranches: string;
  inStockOnly: string;
  resultsOne: string;
  resultsOther: string;
  noResults: string;
  clearFilters: string;
};

type Filters = { q: string; category: string; brand: string; branch: string; stock: boolean };

export function Catalog({
  products,
  categories,
  brands,
  branches,
  labels,
  locale,
}: {
  products: CardProduct[];
  categories: Option[];
  brands: string[];
  branches: Option[];
  labels: CatalogLabels;
  locale: Locale;
}) {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => ({
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    brand: params.get("brand") ?? "",
    branch: params.get("branch") ?? "",
    stock: params.get("stock") === "1",
  }));

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    // Keep filters in the URL so a filtered list can be shared or bookmarked.
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.category) sp.set("category", next.category);
    if (next.brand) sp.set("brand", next.brand);
    if (next.branch) sp.set("branch", next.branch);
    if (next.stock) sp.set("stock", "1");
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  const results = useMemo(() => {
    const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (filters.category && p.categoryId !== filters.category) return false;
      if (filters.brand && p.brand !== filters.brand) return false;
      if (filters.branch && !p.stock[filters.branch]) return false;
      if (filters.stock) {
        const statuses = filters.branch ? [p.stock[filters.branch]] : Object.values(p.stock);
        if (!statuses.some((s) => s === "in" || s === "low")) return false;
      }
      return words.every((w) => p.searchText.includes(w));
    });
  }, [products, filters]);

  // Brands follow the chosen category: with "Tractors" picked, only Eicher is listed.
  const brandsFor = (category: string) =>
    category ? brands.filter((b) => products.some((p) => p.categoryId === category && p.brand === b)) : brands;
  const brandOptions = brandsFor(filters.category);

  const active = filters.q || filters.category || filters.brand || filters.branch || filters.stock;
  // Map digits by hand: not every browser ships Nepali number formatting.
  const count = locale === "ne" ? String(results.length).replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)]) : String(results.length);
  const countText = (results.length === 1 ? labels.resultsOne : labels.resultsOther).replace("{n}", count);

  const select = "neu-inset w-full appearance-none rounded-xl px-4 py-3 pr-10 font-medium text-ink";

  return (
    <div>
      <div className="neu space-y-4 rounded-3xl p-5">
        <label className="relative block">
          <span className="sr-only">{labels.search}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={labels.search}
            className="neu-inset w-full rounded-xl py-3 pl-11 pr-3 text-base placeholder:text-muted"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label>
            <span className="mb-1.5 block pl-1 text-sm font-semibold text-muted">{labels.category}</span>
            <span className="relative block">
              <select value={filters.category} onChange={(e) => {
                  const category = e.target.value;
                  // Drop a brand that isn't sold in the new category.
                  update({ category, brand: brandsFor(category).includes(filters.brand) ? filters.brand : "" });
                }} className={select}>
              <option value="">{labels.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-700" aria-hidden="true" />
            </span>
          </label>
          <label>
            <span className="mb-1.5 block pl-1 text-sm font-semibold text-muted">{labels.brand}</span>
            <span className="relative block">
              <select value={filters.brand} onChange={(e) => update({ brand: e.target.value })} className={select}>
              <option value="">{labels.allBrands}</option>
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-700" aria-hidden="true" />
            </span>
          </label>
          <label className="col-span-2 sm:col-span-1">
            <span className="mb-1.5 block pl-1 text-sm font-semibold text-muted">{labels.branch}</span>
            <span className="relative block">
              <select value={filters.branch} onChange={(e) => update({ branch: e.target.value })} className={select}>
              <option value="">{labels.allBranches}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-700" aria-hidden="true" />
            </span>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={filters.stock}
              onChange={(e) => update({ stock: e.target.checked })}
              className="peer sr-only"
            />
            {/* Neumorphic toggle switch */}
            <span
              aria-hidden="true"
              className="neu-inset relative h-7 w-12 rounded-full transition peer-checked:bg-brand-100 peer-focus-visible:outline-3 peer-focus-visible:outline-harvest-500 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-surface after:shadow-[2px_2px_5px_var(--neu-dark)] after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-brand-600"
            />
            {labels.inStockOnly}
          </label>
          {active && (
            <button
              type="button"
              onClick={() => update({ q: "", category: "", brand: "", branch: "", stock: false })}
              className="neu-btn inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-semibold text-brand-700"
            >
              <X className="size-4" aria-hidden="true" />
              {labels.clearFilters}
            </button>
          )}
        </div>
      </div>

      <p className="mb-5 mt-8 pl-1 font-semibold text-muted" aria-live="polite">
        {countText}
      </p>

      {results.length ? (
        <ProductGrid products={results} labels={labels} branchId={filters.branch || undefined} />
      ) : (
        <div className="neu-inset rounded-3xl p-10 text-center">
          <p className="text-lg font-semibold">{labels.noResults}</p>
          <button
            type="button"
            onClick={() => update({ q: "", category: "", brand: "", branch: "", stock: false })}
            className="neu-primary mt-5 rounded-xl px-5 py-2.5 font-semibold"
          >
            {labels.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}

export function ProductGrid({
  products,
  labels,
  branchId,
}: {
  products: CardProduct[];
  labels: CardLabels;
  branchId?: string;
}) {
  return (
    <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} labels={labels} branchId={branchId} />
        </li>
      ))}
    </ul>
  );
}
