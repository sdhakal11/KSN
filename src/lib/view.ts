import { pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CardLabels, CardProduct } from "@/components/product-bits";
import { formatNumber, imageUrl } from "./format";
import type { Product, SiteData } from "./types";

export function priceText(price: number | null, locale: Locale, dict: Dictionary) {
  if (price === null) return { label: dict.product.callForPrice, value: null };
  return {
    label: dict.product.startingFrom,
    value: `${dict.product.currency} ${formatNumber(price, locale)}`,
  };
}

export function toCard(p: Product, data: SiteData, locale: Locale, dict: Dictionary): CardProduct {
  const category = data.categories.find((c) => c.id === p.categoryId);
  const categoryName = category ? pick(category.name, locale) : "";
  const name = pick(p.name, locale);
  const price = priceText(p.price, locale, dict);
  const sellingBranches = Object.values(p.stock).filter((s) => s !== "out").length;

  return {
    id: p.id,
    href: `/${locale}/products/${p.id}`,
    name,
    brand: p.brand,
    categoryId: p.categoryId,
    categoryName,
    priceLabel: price.label,
    priceValue: price.value,
    photo: p.photos[0] ? imageUrl(p.photos[0], 600) : null,
    availability: sellingBranches > 0 ? dict.product.availableAt(sellingBranches) : dict.product.notAvailable,
    stock: p.stock,
    searchText: [p.name.en, p.name.ne, p.brand, category?.name.en, category?.name.ne]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}

export function cardLabels(dict: Dictionary): CardLabels {
  return { noPhoto: dict.product.noPhoto, stock: dict.stock };
}
