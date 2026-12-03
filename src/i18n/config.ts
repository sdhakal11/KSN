export const locales = ["ne", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ne";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Text stored in both languages. Nepali falls back to English when empty. */
export type Localized = { en: string; ne: string };

export function pick(text: Localized, locale: Locale): string {
  return (locale === "ne" ? text.ne || text.en : text.en || text.ne) ?? "";
}
