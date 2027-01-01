export const AVAILABLE_LANGS = ['en', 'de', 'fr', 'it', 'es', 'pl', 'ru', 'ar'] as const;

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

export function isRtlLang(lang: string | null | undefined): boolean {
  return !!lang && (RTL_LANGS as readonly string[]).includes(lang);
}

export function isAppLang(value: string | null | undefined): value is AppLang {
  return !!value && (AVAILABLE_LANGS as readonly string[]).includes(value);
}
