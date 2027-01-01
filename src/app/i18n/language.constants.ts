export const AVAILABLE_LANGS = ['en', 'de', 'fr', 'it', 'es', 'pl', 'ru', 'ar', 'zh-hk', 'ja'] as const;

export type AppLang = (typeof AVAILABLE_LANGS)[number];

export const DEFAULT_LANG: AppLang = 'en';

export const SITE_ORIGIN = 'https://ceylonjojotravels.com';

export const TRANSLOCO_SCOPES = [
  'common',
  'home',
  'about',
  'services',
  'tours',
  'destinations',
  'contact',
  'booking',
  'seo',
  'routes',
  'guides',
  'testimonials',
] as const;

export type TranslocoScope = (typeof TRANSLOCO_SCOPES)[number];

/** Languages written right to left (page gets dir="rtl"). */
export const RTL_LANGS: readonly AppLang[] = ['ar'];

/**
 * BCP 47 tag for <html lang>, hreflang, schema inLanguage. URL codes stay
 * lowercase (/zh-hk/...); the tag uses the standard casing (zh-HK).
 */
export const HTML_LANG: Partial<Record<AppLang, string>> = {
  'zh-hk': 'zh-HK',
};

export function htmlLangFor(lang: AppLang): string {
  return HTML_LANG[lang] ?? lang;
}

export function isRtlLang(lang: string | null | undefined): boolean {
  return !!lang && (RTL_LANGS as readonly string[]).includes(lang);
}

export function isAppLang(value: string | null | undefined): value is AppLang {
  return !!value && (AVAILABLE_LANGS as readonly string[]).includes(value);
}
