import type { Locale } from "@/i18n/config";

/** 1850000 -> "18,50,000" (en) or "१८,५०,०००" (ne), using Nepali/Indian digit grouping. */
export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-IN").format(n);
}

/** "+977 9801522271" -> "tel:+9779801522271". Local numbers get the +977 prefix. */
export function telHref(phone: string): string {
  return `tel:+${internationalDigits(phone)}`;
}

/** WhatsApp click-to-chat link with an optional prefilled message. */
export function whatsappHref(phone: string, message?: string): string {
  const base = `https://wa.me/${internationalDigits(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

function internationalDigits(phone: string): string {
  const digits = phone.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d))).replace(/\D/g, "");
  if (digits.startsWith("977")) return digits;
  return `977${digits.replace(/^0+/, "")}`;
}

/**
 * Photo links from the sheet. Google Drive share links are turned into direct
 * image links at the requested width, so phones on slow data don't download
 * full-size camera photos. Other links are used as they are.
 */
export function imageUrl(link: string, width = 800): string {
  const id = driveFileId(link);
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w${width}`;
  return link.startsWith("/") ? asset(link) : link;
}

/** Path to a file in public/, with the GitHub Pages base path in front when there is one. */
export function asset(path: string): string {
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
}

function driveFileId(link: string): string | null {
  try {
    const url = new URL(link);
    if (url.hostname !== "drive.google.com" && url.hostname !== "docs.google.com") return null;
    const match = url.pathname.match(/\/d\/([\w-]{10,})/);
    return match?.[1] ?? url.searchParams.get("id");
  } catch {
    return null;
  }
}
