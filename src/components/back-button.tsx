"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

// Counts page views inside the site since the tab opened. The back button only
// uses the browser's history when the previous page was one of ours, so a
// visitor who arrived from Google isn't sent back to Google.
let pagesSeen = 0;

const LOCALE_KEY = "ksn-locale";

/** Called by the language switch: the visitor's choice sticks while they go back and forward. */
export function rememberLocale(locale: string) {
  try {
    sessionStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // storage blocked: the switch still works, Back just won't keep the language
  }
}

/** Mounted once in the layout. */
export function NavTracker() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    pagesSeen += 1;
    // The first page keeps the language in its URL (a shared link stays as sent).
    if (pagesSeen === 1 || !pathname) return;

    // Links inside the site never change the language, and the switch saves the
    // new choice before it navigates. So landing on the other language here means
    // the visitor went back or forward to a page seen before the switch: show it
    // in the language they chose instead.
    let chosen: string | null = null;
    try {
      chosen = sessionStorage.getItem(LOCALE_KEY);
    } catch {}
    const current = pathname.split("/")[1];
    if ((chosen === "en" || chosen === "ne") && chosen !== current) {
      router.replace(pathname.replace(new RegExp(`^/${current}(?=/|$)`), `/${chosen}`) + window.location.search, {
        scroll: false,
      });
    }
  }, [pathname, router]);
  return null;
}

/**
 * Goes back to the previous page (keeping its filters and scroll position).
 * When there is no previous page on this site, it links to `fallback` instead.
 */
export function BackButton({ fallback, label }: { fallback: string; label: string }) {
  const router = useRouter();
  return (
    <Link
      href={fallback}
      onClick={(e) => {
        if (pagesSeen > 1 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault();
          router.back();
        }
      }}
      className="neu-btn mb-8 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold text-brand-700"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}
