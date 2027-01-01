import { AppLang } from './language.constants';

/** Stable guide article ids (Wave 1+). */
export type GuideId = 'best-time-to-visit-sri-lanka';

/**
 * Localized slugs per language.
 * Empty string = locale not ready yet (exclude from sitemap/hreflang; 301 → EN).
 */
export type GuideSlugMap = Record<GuideId, Record<AppLang, string>>;

export const GUIDE_SLUG_MAP: GuideSlugMap = {
  'best-time-to-visit-sri-lanka': {
    en: 'best-time-to-visit-sri-lanka',
    de: 'beste-reisezeit-sri-lanka',
    fr: 'quand-partir-au-sri-lanka',
    it: 'quando-andare-in-sri-lanka',
    es: 'mejor-época-para-viajar-a-sri-lanka',
    pl: 'kiedy-jechać-na-sri-lankę',
    ru: 'когда-лучше-ехать-на-шри-ланку',
    ar: 'أفضل-وقت-لزيارة-سريلانكا',
    'zh-hk': '斯里蘭卡最佳旅遊季節',
    ja: 'スリランカのベストシーズン',
  },
};

/** False = keep out of routes, prerender and sitemap until copy is approved. */
export const GUIDE_APPROVED: Record<GuideId, boolean> = {
  'best-time-to-visit-sri-lanka': true,
};

export const GUIDE_IDS = Object.keys(GUIDE_SLUG_MAP) as GuideId[];

export function slugForGuide(guideId: GuideId, lang: AppLang): string {
  return GUIDE_SLUG_MAP[guideId]?.[lang] || '';
}

export function isGuideReady(guideId: GuideId, lang: AppLang): boolean {
  return Boolean(GUIDE_APPROVED[guideId] && slugForGuide(guideId, lang));
}

/** Retired guide slugs per language → guide id (Russian → Cyrillic; es/pl accents). */
export const LEGACY_GUIDE_SLUGS_BY_LANG: Partial<Record<AppLang, Record<string, GuideId>>> = {
  ru: { 'kogda-luchshe-ekhat-na-shri-lanku': 'best-time-to-visit-sri-lanka' },
  es: { 'mejor-epoca-para-viajar-a-sri-lanka': 'best-time-to-visit-sri-lanka' },
  pl: { 'kiedy-jechac-na-sri-lanke': 'best-time-to-visit-sri-lanka' },
};

/** Flat retired guide slug → guide id (any language). */
export const LEGACY_GUIDE_SLUGS: Record<string, GuideId> = Object.assign(
  {},
  ...Object.values(LEGACY_GUIDE_SLUGS_BY_LANG),
);

export function resolveGuideIdFromSlug(slug: string): GuideId | null {
  if (LEGACY_GUIDE_SLUGS[slug]) {
    return LEGACY_GUIDE_SLUGS[slug];
  }
  for (const id of GUIDE_IDS) {
    for (const lang of Object.keys(GUIDE_SLUG_MAP[id]) as AppLang[]) {
      if (GUIDE_SLUG_MAP[id][lang] === slug) {
        return id;
      }
    }
  }
  return null;
}

/** Canonical English path for incomplete locale fallbacks. */
export function enGuidePath(guideId: GuideId): string {
  return `/en/travel-guides/${GUIDE_SLUG_MAP[guideId].en}`;
}
