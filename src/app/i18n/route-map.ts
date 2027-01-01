import { AppLang } from './language.constants';

export type RouteId =
  | 'home'
  | 'about'
  | 'services'
  | 'tours'
  | 'destinations'
  | 'contact'
  | 'booking'
  | 'bookingSuccess'
  | 'testimonials'
  | 'guides';

export type LocalizedSegments = Record<AppLang, string>;

/** Stable routeId → localized path segment per language (empty = home). */
export const ROUTE_MAP: Record<RouteId, LocalizedSegments> = {
  home: {
    en: '',
    de: '',
    fr: '',
    it: '',
    es: '',
    pl: '',
    ru: '',
    ar: '',
    'zh-hk': '',
    ja: '',
  },
  about: {
    en: 'about-us',
    de: 'über-uns',
    fr: 'à-propos',
    it: 'chi-siamo',
    es: 'sobre-nosotros',
    pl: 'o-nas',
    ru: 'о-нас',
    ar: 'من-نحن',
    'zh-hk': '關於我們',
    ja: '会社概要',
  },
  services: {
    en: 'our-services',
    de: 'leistungen',
    fr: 'services',
    it: 'servizi',
    es: 'servicios',
    pl: 'usługi',
    ru: 'услуги',
    ar: 'خدماتنا',
    'zh-hk': '包車服務',
    ja: 'サービス',
  },
  tours: {
    en: 'tours',
    de: 'touren',
    fr: 'circuits',
    it: 'tour',
    es: 'tours',
    pl: 'wycieczki',
    ru: 'туры',
    ar: 'جولات',
    'zh-hk': '行程',
    ja: 'ツアー',
  },
  destinations: {
    en: 'destinations',
    de: 'reiseziele',
    fr: 'destinations',
    it: 'destinazioni',
    es: 'destinos',
    pl: 'destynacje',
    ru: 'направления',
    ar: 'الوجهات',
    'zh-hk': '景點',
    ja: '観光地',
  },
  contact: {
    en: 'contact',
    de: 'kontakt',
    fr: 'contact',
    it: 'contatti',
    es: 'contacto',
    pl: 'kontakt',
    ru: 'контакты',
    ar: 'اتصل-بنا',
    'zh-hk': '聯絡我們',
    ja: 'お問い合わせ',
  },
  booking: {
    en: 'booking',
    de: 'buchung',
    fr: 'réservation',
    it: 'prenotazione',
    es: 'reserva',
    pl: 'rezerwacja',
    ru: 'бронирование',
    ar: 'الحجز',
    'zh-hk': '預訂',
    ja: '予約',
  },
  bookingSuccess: {
    en: 'booking-success',
    de: 'buchung-erfolgreich',
    fr: 'réservation-confirmée',
    it: 'prenotazione-confermata',
    es: 'reserva-confirmada',
    pl: 'rezerwacja-potwierdzona',
    ru: 'бронирование-подтверждено',
    ar: 'تأكيد-الحجز',
    'zh-hk': '預訂成功',
    ja: '予約完了',
  },
  testimonials: {
    en: 'customer-testimonials',
    de: 'kundenbewertungen',
    fr: 'témoignages',
    it: 'recensioni',
    es: 'opiniones',
    pl: 'opinie',
    ru: 'отзывы',
    ar: 'آراء-العملاء',
    'zh-hk': '客人評價',
    ja: 'お客様の声',
  },
  guides: {
    en: 'travel-guides',
    de: 'reiseführer',
    fr: 'guides-voyage',
    it: 'guide-di-viaggio',
    es: 'guías-viaje',
    pl: 'przewodniki',
    ru: 'путеводители',
    ar: 'أدلة-السفر',
    'zh-hk': '旅遊指南',
    ja: '旅行ガイド',
  },
};

/**
 * Retired path segments per language. They still resolve, and vercel.json
 * 301s them to the current ROUTE_MAP value. Russian moved from Latin to
 * Cyrillic; de/fr/es/pl gained their proper accents (über, à, guías, usługi…).
 */
export const LEGACY_SEGMENTS_BY_LANG: Partial<Record<AppLang, Partial<Record<RouteId, string[]>>>> = {
  ru: {
    about: ['o-nas'],
    services: ['uslugi'],
    tours: ['tury'],
    destinations: ['napravleniya'],
    contact: ['kontakty'],
    booking: ['bronirovanie'],
    bookingSuccess: ['bronirovanie-uspeshno'],
    testimonials: ['otzyvy'],
    guides: ['putevoditeli'],
  },
  de: {
    about: ['uber-uns'],
    guides: ['reisefuehrer'],
  },
  fr: {
    about: ['a-propos'],
    testimonials: ['temoignages'],
    booking: ['reservation'],
    bookingSuccess: ['reservation-confirmee'],
  },
  es: {
    guides: ['guias-viaje'],
  },
  pl: {
    services: ['uslugi'],
  },
};

/** All retired segments per route (any language), for matching old links. */
export const LEGACY_SEGMENTS: Partial<Record<RouteId, string[]>> = (() => {
  const out: Partial<Record<RouteId, string[]>> = {};
  for (const byRoute of Object.values(LEGACY_SEGMENTS_BY_LANG)) {
    for (const [routeId, segs] of Object.entries(byRoute ?? {}) as [RouteId, string[]][]) {
      out[routeId] = [...(out[routeId] ?? []), ...segs];
    }
  }
  return out;
})();

export function segmentFor(routeId: RouteId, lang: AppLang): string {
  return ROUTE_MAP[routeId][lang];
}

export function resolveRouteIdFromSegment(segment: string): RouteId | null {
  for (const [routeId, segments] of Object.entries(ROUTE_MAP) as [RouteId, LocalizedSegments][]) {
    if (Object.values(segments).includes(segment)) {
      return routeId;
    }
  }
  for (const [routeId, legacy] of Object.entries(LEGACY_SEGMENTS) as [RouteId, string[]][]) {
    if (legacy.includes(segment)) {
      return routeId;
    }
  }
  return null;
}

export function isSegmentForRoute(routeId: RouteId, segment: string): boolean {
  return (
    Object.values(ROUTE_MAP[routeId]).includes(segment) ||
    (LEGACY_SEGMENTS[routeId] ?? []).includes(segment)
  );
}
