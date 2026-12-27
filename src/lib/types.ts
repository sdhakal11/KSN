import type { Localized } from "@/i18n/config";

export type StockStatus = "in" | "low" | "out";

export type Category = {
  id: string;
  name: Localized;
  order: number;
};

export type Spec = { label: string; value: string };

export type Product = {
  id: string;
  name: Localized;
  categoryId: string;
  brand: string;
  /** Starting price in rupees, or null for "Call for price". */
  price: number | null;
  specs: Spec[];
  description: Localized;
  photos: string[];
  featured: boolean;
  /** Branch ID -> stock status. Branches that don't sell the product are left out. */
  stock: Record<string, StockStatus>;
};

export type Branch = {
  id: string;
  /** Location, e.g. Birtamod. */
  name: Localized;
  /** Name of the shop at this location, e.g. Red Panda Auto. Empty if not set. */
  shop: Localized;
  address: Localized;
  phones: string[];
  whatsapp: string;
  mapUrl: string;
  hours: string;
};

export type SiteData = {
  products: Product[];
  categories: Category[];
  branches: Branch[];
  /** Problems found in the sheet (unknown category, unknown branch column, ...). */
  warnings: string[];
};
