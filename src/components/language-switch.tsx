"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/i18n/config";

export const languageSwitchClass =
  "neu-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-brand-800";

/** Link to the same page in the other language. */
export function LanguageSwitch({ locale, label, title }: { locale: Locale; label: string; title: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const other: Locale = locale === "ne" ? "en" : "ne";
  const href = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`);

  return (
    <Link href={href} hrefLang={other} title={title} className={languageSwitchClass}>
      <Languages className="size-4" aria-hidden="true" />
      <span lang={other}>{label}</span>
    </Link>
  );
}
