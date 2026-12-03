import Link from "next/link";
import { lang } from "next/root-params";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="neu-inset mx-auto grid size-36 place-items-center rounded-full text-5xl font-bold text-brand-700">404</p>
      <h1 className="mt-4 text-2xl font-bold">{dict.notFound.title}</h1>
      <p className="mt-2 text-lg text-muted">{dict.notFound.text}</p>
      <Link
        href={`/${locale}`}
        className="neu-primary mt-8 inline-block rounded-xl px-5 py-2.5 font-semibold"
      >
        {dict.notFound.back}
      </Link>
    </div>
  );
}
