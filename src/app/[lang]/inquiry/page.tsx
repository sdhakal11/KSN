import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { Suspense } from "react";
import { isLocale, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { BackButton } from "@/components/back-button";
import { InquiryForm, type InquiryBranch, type InquiryProduct } from "@/components/inquiry-form";
import { getSiteData } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await lang();
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.inquiry.title,
    description: dict.inquiry.intro,
    alternates: { languages: { ne: "/ne/inquiry", en: "/en/inquiry" } },
  };
}

export default async function InquiryPage() {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const data = await getSiteData();

  const join = (...parts: string[]) => parts.filter(Boolean).join(" · ");
  const branches: InquiryBranch[] = data.branches.map((b) => ({
    id: b.id,
    label: join(pick(b.name, locale), pick(b.shop, locale)),
    sheet: join(pick(b.name, "en"), pick(b.shop, "en")),
    phone: b.phones[0],
  }));
  const products: InquiryProduct[] = data.products.map((p) => ({
    id: p.id,
    label: pick(p.name, locale),
    sheet: pick(p.name, "en"),
  }));
  // Functions can't be passed to a client component, so the branch name goes in as a placeholder.
  const labels = { ...dict.inquiry, successText: dict.inquiry.successText("{branch}") };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <BackButton fallback={`/${locale}`} label={dict.nav.back} />
      <h1 className="text-3xl font-bold text-brand-900 md:text-4xl">{dict.inquiry.title}</h1>
      <p className="mb-8 mt-2 text-lg text-muted">{dict.inquiry.intro}</p>
      <Suspense fallback={<div className="neu h-[34rem] rounded-3xl" />}>
        <InquiryForm
          branches={branches}
          products={products}
          labels={labels}
          endpoint={process.env.NEXT_PUBLIC_INQUIRY_URL || undefined}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}
