"use client";

import { useParams } from "next/navigation";
import { isLocale } from "@/i18n/config";

const text = {
  ne: { title: "केही गडबड भयो", body: "यो पृष्ठ खोल्न सकिएन। केही बेरमा फेरि प्रयास गर्नुहोस्।", retry: "फेरि प्रयास गर्नुहोस्" },
  en: { title: "Something went wrong", body: "We couldn't load this page. Please try again in a moment.", retry: "Try again" },
};

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ lang: string }>();
  const t = text[params?.lang && isLocale(params.lang) ? params.lang : "ne"];
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="mt-2 text-lg text-muted">{t.body}</p>
      <button
        type="button"
        onClick={reset}
        className="neu-primary mt-8 rounded-xl px-5 py-2.5 font-semibold"
      >
        {t.retry}
      </button>
    </div>
  );
}
