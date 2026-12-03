import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "पृष्ठ भेटिएन · Page not found | Krishi Sansar Nepal",
};

export default function GlobalNotFound() {
  return (
    <html lang="ne">
      <body className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="neu-inset mx-auto grid size-36 place-items-center rounded-full text-5xl font-bold text-brand-700">404</p>
          <h1 className="mt-4 text-2xl font-bold">पृष्ठ भेटिएन</h1>
          <p lang="en" className="text-lg text-muted">Page not found</p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/ne" className="neu-primary rounded-xl px-5 py-2.5 font-semibold">
              गृहपृष्ठ
            </Link>
            <Link href="/en" lang="en" className="neu-btn rounded-xl px-5 py-2.5 font-semibold text-brand-700">
              Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
