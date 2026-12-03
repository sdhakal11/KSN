import Link from "next/link";
import { CategoryIcon } from "./icons";
import type { StockStatus } from "@/lib/types";

const stockStyles: Record<StockStatus, string> = {
  in: "text-stock-in",
  low: "text-stock-low",
  out: "text-stock-out",
};

const dotStyles: Record<StockStatus, string> = {
  in: "bg-stock-in shadow-[0_0_0_3px_var(--color-stock-in-bg)]",
  low: "bg-harvest-500 shadow-[0_0_0_3px_var(--color-stock-low-bg)]",
  out: "bg-stock-out shadow-[0_0_0_3px_var(--color-stock-out-bg)]",
};

export function StockBadge({ status, label }: { status: StockStatus; label: string }) {
  return (
    <span
      className={`neu-inset-sm inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${stockStyles[status]}`}
    >
      <span className={`size-2 rounded-full ${dotStyles[status]}`} aria-hidden="true" />
      {label}
    </span>
  );
}

/** Product photo, or a tinted panel with the category icon when there is none. */
export function ProductImage({
  src,
  alt,
  categoryId,
  placeholder,
  className = "",
  eager = false,
}: {
  src: string | null;
  alt: string;
  categoryId: string;
  placeholder: string;
  className?: string;
  eager?: boolean;
}) {
  if (!src) {
    return (
      <div className={`neu-inset flex flex-col items-center justify-center gap-2 text-brand-500/45 ${className}`}>
        <CategoryIcon id={categoryId} className="size-16 stroke-[1.25]" />
        {placeholder && <span className="text-xs font-semibold text-muted">{placeholder}</span>}
      </div>
    );
  }
  return (
    // Plain <img>: photos come from arbitrary links in the sheet, and Drive
    // links are already resized by imageUrl().
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`neu-inset object-cover p-1 ${className}`}
    />
  );
}

/** Everything a product card shows, already translated, so it can be passed to the client-side catalog. */
export type CardProduct = {
  id: string;
  href: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  priceLabel: string;
  priceValue: string | null;
  photo: string | null;
  availability: string;
  stock: Partial<Record<string, StockStatus>>;
  searchText: string;
};

export type CardLabels = {
  noPhoto: string;
  stock: Record<StockStatus, string>;
};

export function ProductCard({
  product,
  labels,
  branchId,
}: {
  product: CardProduct;
  labels: CardLabels;
  /** When the catalog is filtered by branch, show that branch's stock instead of the branch count. */
  branchId?: string;
}) {
  const status = branchId ? product.stock[branchId] : undefined;
  return (
    <Link
      href={product.href}
      className="neu group flex w-full flex-col rounded-3xl p-3 transition-[box-shadow,transform] duration-200 hover:-translate-y-1 hover:neu-lg active:translate-y-0"
    >
      <ProductImage
        src={product.photo}
        alt={product.name}
        categoryId={product.categoryId}
        placeholder={labels.noPhoto}
        className="aspect-[4/3] w-full rounded-2xl"
      />
      <div className="flex flex-1 flex-col gap-1 px-2 pb-2 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          {[product.categoryName, product.brand].filter(Boolean).join(" · ")}
        </p>
        <h3 className="text-lg font-bold leading-snug text-ink group-hover:text-brand-700">{product.name}</h3>
        <div className="mt-auto pt-2">
          {product.priceValue ? (
            <p className="text-sm text-muted">
              {product.priceLabel}{" "}
              <span className="block text-xl font-bold text-brand-800">{product.priceValue}</span>
            </p>
          ) : (
            <p className="text-base font-semibold text-brand-700">{product.priceLabel}</p>
          )}
          <div className="mt-3">
            {status ? (
              <StockBadge status={status} label={labels.stock[status]} />
            ) : (
              <p className="text-sm text-muted">{product.availability}</p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
