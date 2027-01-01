import { AppLang } from './language.constants';

export type TourId =
  | 'ella-day-tour'
  | 'galle-day-tour'
  | 'kandy-day-tour'
  | 'sigiriya-day-tour'
  | '2-day-ella-kandy-private-tour-sri-lanka'
  | '2-day-ella-yala-private-tour-sri-lanka'
  | '4-day-sri-lanka-tour'
  | '5-day-sri-lanka-tour'
  | '6-day-sri-lanka-private-tour'
  | '7-day-sri-lanka-tour'
  | '8-day-sri-lanka-private-tour'
  | '10-day-sri-lanka-tour';

export type TourSlugMap = Record<TourId, Record<AppLang, string>>;

export const TOUR_SLUG_MAP: TourSlugMap = {
  'ella-day-tour': {
    en: 'ella-day-tour',
    de: 'ella-tagesausflug',
    fr: 'excursion-ella',
    it: 'escursione-ella',
    es: 'excursión-ella',
    pl: 'wycieczka-ella',
    ru: 'однодневный-тур-элла',
    ar: 'رحلة-يومية-إلى-إيلا',
    'zh-hk': '埃拉包車一日遊',
    ja: 'エッラ日帰りツアー',
  },
  'galle-day-tour': {
    en: 'galle-day-tour',
    de: 'galle-tagesausflug',
    fr: 'excursion-galle',
    it: 'escursione-galle',
    es: 'excursión-galle',
    pl: 'wycieczka-galle',
    ru: 'однодневный-тур-галле',
    ar: 'رحلة-يومية-إلى-غالي',
    'zh-hk': '加勒包車一日遊',
    ja: 'ゴール日帰りツアー',
  },
  'kandy-day-tour': {
    en: 'kandy-day-tour',
    de: 'kandy-tagesausflug',
    fr: 'excursion-kandy',
    it: 'escursione-kandy',
    es: 'excursión-kandy',
    pl: 'wycieczka-kandy',
    ru: 'однодневный-тур-канди',
    ar: 'رحلة-يومية-إلى-كاندي',
    'zh-hk': '康提包車一日遊',
    ja: 'キャンディ日帰りツアー',
  },
  'sigiriya-day-tour': {
    en: 'sigiriya-day-tour',
    de: 'sigiriya-tagesausflug',
    fr: 'excursion-sigiriya',
    it: 'escursione-sigiriya',
    es: 'excursión-sigiriya',
    pl: 'wycieczka-sigiriya',
    ru: 'однодневный-тур-сигирия',
    ar: 'رحلة-يومية-إلى-سيجيريا',
    'zh-hk': '獅子岩包車一日遊',
    ja: 'シーギリヤ日帰りツアー',
  },
  '2-day-ella-kandy-private-tour-sri-lanka': {
    en: '2-day-ella-kandy-private-tour',
    de: '2-tage-ella-kandy-privattour',
    fr: 'circuit-2-jours-ella-kandy',
    it: 'tour-2-giorni-ella-kandy',
    es: 'tour-2-días-ella-kandy',
    pl: '2-dni-ella-kandy',
    ru: '2-дня-элла-канди',
    ar: 'جولة-يومين-إيلا-وكاندي',
    'zh-hk': '康提埃拉包車兩日遊',
    ja: 'キャンディエッラ2日間ツアー',
  },
  '2-day-ella-yala-private-tour-sri-lanka': {
    en: '2-day-ella-yala-safari',
    de: '2-tage-ella-yala-safari',
    fr: 'circuit-2-jours-ella-yala',
    it: 'tour-2-giorni-ella-yala',
    es: 'tour-2-días-ella-yala',
    pl: '2-dni-ella-yala',
    ru: '2-дня-элла-яла',
    ar: 'جولة-يومين-إيلا-وسفاري-يالا',
    'zh-hk': '埃拉雅拉包車兩日遊',
    ja: 'エッラヤーラ2日間ツアー',
  },
  '4-day-sri-lanka-tour': {
    en: '4-day-sri-lanka-tour',
    de: '4-tage-sri-lanka-rundreise',
    fr: 'circuit-sri-lanka-4-jours',
    it: 'tour-sri-lanka-4-giorni',
    es: 'tour-sri-lanka-4-días',
    pl: '4-dni-sri-lanka',
    ru: '4-дня-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-4-أيام',
    'zh-hk': '斯里蘭卡包車4日遊',
    ja: 'スリランカ4日間ツアー',
  },
  '5-day-sri-lanka-tour': {
    en: '5-day-sri-lanka-tour',
    de: '5-tage-sri-lanka-rundreise',
    fr: 'circuit-sri-lanka-5-jours',
    it: 'tour-sri-lanka-5-giorni',
    es: 'tour-sri-lanka-5-días',
    pl: '5-dni-sri-lanka',
    ru: '5-дней-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-5-أيام',
    'zh-hk': '斯里蘭卡包車5日遊',
    ja: 'スリランカ5日間ツアー',
  },
  '6-day-sri-lanka-private-tour': {
    en: '6-day-sri-lanka-private-tour',
    de: '6-tage-sri-lanka-privattour',
    fr: 'circuit-privé-sri-lanka-6-jours',
    it: 'tour-privato-sri-lanka-6-giorni',
    es: 'tour-privado-sri-lanka-6-días',
    pl: '6-dni-prywatny-sri-lanka',
    ru: '6-дней-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-6-أيام',
    'zh-hk': '斯里蘭卡包車6日遊',
    ja: 'スリランカ6日間ツアー',
  },
  '7-day-sri-lanka-tour': {
    en: '7-day-sri-lanka-tour',
    de: '7-tage-sri-lanka-rundreise',
    fr: 'circuit-sri-lanka-7-jours',
    it: 'tour-sri-lanka-7-giorni',
    es: 'tour-sri-lanka-7-días',
    pl: '7-dni-sri-lanka',
    ru: '7-дней-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-7-أيام',
    'zh-hk': '斯里蘭卡包車7日遊',
    ja: 'スリランカ7日間ツアー',
  },
  '8-day-sri-lanka-private-tour': {
    en: '8-day-sri-lanka-private-tour',
    de: '8-tage-sri-lanka-privattour',
    fr: 'circuit-privé-sri-lanka-8-jours',
    it: 'tour-privato-sri-lanka-8-giorni',
    es: 'tour-privado-sri-lanka-8-días',
    pl: '8-dni-prywatny-sri-lanka',
    ru: '8-дней-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-8-أيام',
    'zh-hk': '斯里蘭卡包車8日遊',
    ja: 'スリランカ8日間ツアー',
  },
  '10-day-sri-lanka-tour': {
    en: '10-day-sri-lanka-tour',
    de: '10-tage-sri-lanka-rundreise',
    fr: 'circuit-sri-lanka-10-jours',
    it: 'tour-sri-lanka-10-giorni',
    es: 'tour-sri-lanka-10-días',
    pl: '10-dni-sri-lanka',
    ru: '10-дней-шри-ланка',
    ar: 'برنامج-سياحي-سريلانكا-10-أيام',
    'zh-hk': '斯里蘭卡包車10日遊',
    ja: 'スリランカ10日間ツアー',
  },
};

export const TOUR_IDS = Object.keys(TOUR_SLUG_MAP) as TourId[];

/** Legacy flat English tour paths → stable tour id (for redirects). */
export const LEGACY_TOUR_PATHS: Record<string, TourId> = {
  'ella-day-tour': 'ella-day-tour',
  'galle-day-tour': 'galle-day-tour',
  'kandy-day-tour': 'kandy-day-tour',
  'sigiriya-day-tour': 'sigiriya-day-tour',
  '2-day-ella-kandy-private-tour-sri-lanka': '2-day-ella-kandy-private-tour-sri-lanka',
  '2-day-ella-yala-private-tour-sri-lanka': '2-day-ella-yala-private-tour-sri-lanka',
  '4-day-sri-lanka-tour': '4-day-sri-lanka-tour',
  '5-day-sri-lanka-tour': '5-day-sri-lanka-tour',
  '6-day-sri-lanka-private-tour': '6-day-sri-lanka-private-tour',
  '7-day-sri-lanka-tour': '7-day-sri-lanka-tour',
  '8-day-sri-lanka-private-tour': '8-day-sri-lanka-private-tour',
  '10-day-sri-lanka-tour': '10-day-sri-lanka-tour',
};

/**
 * Retired slugs per language → tour id, so old links still resolve (vercel.json
 * 301s them). Russian moved to Cyrillic; es/fr gained accents (días, excursión, privé).
 */
export const LEGACY_TOUR_SLUGS_BY_LANG: Partial<Record<AppLang, Record<string, TourId>>> = {
  ru: {
    'odnodnevnyy-tur-ella': 'ella-day-tour',
    'odnodnevnyy-tur-galle': 'galle-day-tour',
    'odnodnevnyy-tur-kandy': 'kandy-day-tour',
    'odnodnevnyy-tur-sigiriya': 'sigiriya-day-tour',
    '2-dnya-ella-kandy': '2-day-ella-kandy-private-tour-sri-lanka',
    '2-dnya-ella-yala': '2-day-ella-yala-private-tour-sri-lanka',
    '4-dnya-shri-lanka': '4-day-sri-lanka-tour',
    '5-dney-shri-lanka': '5-day-sri-lanka-tour',
    '6-dney-shri-lanka': '6-day-sri-lanka-private-tour',
    '7-dney-shri-lanka': '7-day-sri-lanka-tour',
    '8-dney-shri-lanka': '8-day-sri-lanka-private-tour',
    '10-dney-shri-lanka': '10-day-sri-lanka-tour',
  },
  es: {
    'excursion-ella': 'ella-day-tour',
    'excursion-galle': 'galle-day-tour',
    'excursion-kandy': 'kandy-day-tour',
    'excursion-sigiriya': 'sigiriya-day-tour',
    'tour-2-dias-ella-kandy': '2-day-ella-kandy-private-tour-sri-lanka',
    'tour-2-dias-ella-yala': '2-day-ella-yala-private-tour-sri-lanka',
    'tour-sri-lanka-4-dias': '4-day-sri-lanka-tour',
    'tour-sri-lanka-5-dias': '5-day-sri-lanka-tour',
    'tour-sri-lanka-7-dias': '7-day-sri-lanka-tour',
    'tour-sri-lanka-10-dias': '10-day-sri-lanka-tour',
    'tour-privado-sri-lanka-6-dias': '6-day-sri-lanka-private-tour',
    'tour-privado-sri-lanka-8-dias': '8-day-sri-lanka-private-tour',
  },
  fr: {
    'circuit-prive-sri-lanka-6-jours': '6-day-sri-lanka-private-tour',
    'circuit-prive-sri-lanka-8-jours': '8-day-sri-lanka-private-tour',
  },
};

/** Flat retired slug → tour id (any language). */
export const LEGACY_LOCALIZED_SLUGS: Record<string, TourId> = Object.assign(
  {},
  ...Object.values(LEGACY_TOUR_SLUGS_BY_LANG),
);

export function slugForTour(tourId: TourId, lang: AppLang): string {
  return TOUR_SLUG_MAP[tourId][lang];
}

export function resolveTourIdFromSlug(slug: string): TourId | null {
  for (const [tourId, slugs] of Object.entries(TOUR_SLUG_MAP) as [TourId, Record<AppLang, string>][]) {
    if (Object.values(slugs).includes(slug)) {
      return tourId;
    }
  }
  return LEGACY_TOUR_PATHS[slug] ?? LEGACY_LOCALIZED_SLUGS[slug] ?? null;
}
