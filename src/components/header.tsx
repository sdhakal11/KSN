import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LanguageSwitch, languageSwitchClass } from "./language-switch";
import { Logo } from "./logo";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const nav = [
    { href: `/${locale}/products`, label: dict.nav.products },
    { href: `/${locale}/branches`, label: dict.nav.branches },
    { href: `/${locale}/inquiry`, label: dict.nav.inquiry },
  ];

  const switchFallback = (
    <Link href={`/${locale === "ne" ? "en" : "ne"}`} className={languageSwitchClass}>
      {dict.nav.switchTo}
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 bg-surface/90 shadow-[0_6px_16px_-8px_var(--neu-dark)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={`/${locale}`} aria-label={dict.nav.home} className="rounded-2xl">
          <Logo name={dict.site.name} />
        </Link>
        <nav className="hidden items-center gap-3 sm:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="neu-btn rounded-xl px-4 py-2 font-semibold text-ink hover:text-brand-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Suspense fallback={switchFallback}>
          <LanguageSwitch locale={locale} label={dict.nav.switchTo} title={dict.nav.switchLabel} />
        </Suspense>
      </div>
      <nav className="grid grid-cols-3 gap-2 px-4 pb-3 sm:hidden" aria-label="Main">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="neu-btn rounded-xl py-2 text-center font-semibold text-brand-800"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
