import { Injectable, inject, DOCUMENT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { AVAILABLE_LANGS, AppLang, htmlLangFor, isRtlLang } from './language.constants';
import { LocalizedRouterService } from './localized-router.service';
import { RouteId } from './route-map';
import { TourId } from './tour-slug-map';
import { GuideId, isGuideReady } from './guide-slug-map';

const JSON_LD_ATTR = 'data-cj-jsonld';

export interface TourJsonLdInput {
  title: string;
  description?: string;
  overview?: string;
  price?: number;
  duration?: string;
  image?: string;
  faq?: Array<{ question: string; answer: string }>;
  reviews?: Array<{ author: string; reviewBody: string; ratingValue?: number }>;
  aggregateRating?: { ratingValue: number; reviewCount: number };
}


/** Regional English hreflang tags that all point to the /en page. */
const ENGLISH_REGIONS = ['en-GB', 'en-US', 'en-AU', 'en-NZ'] as const;

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly transloco = inject(TranslocoService);
  private readonly localizedRouter = inject(LocalizedRouterService);
  private readonly document = inject(DOCUMENT);

  async applyGuideArticleSeo(options: {
    lang: AppLang;
    guideId: GuideId;
    title: string;
    description: string;
    faq?: Array<{ question: string; answer: string }>;
    lastUpdated?: string;
  }): Promise<void> {
    const { lang, guideId, title, description, faq, lastUpdated } = options;

    try {
      await firstValueFrom(this.transloco.load(`seo/${lang}`));
      await firstValueFrom(this.transloco.load(`common/${lang}`));
    } catch {
      /* ignore */
    }

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });

    const canonical = this.localizedRouter.absoluteUrlFor('guides', { lang, guideId });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:locale', content: this.ogLocale(lang) });
    this.meta.updateTag({ property: 'og:site_name', content: 'Ceylon Jojo Travels' });
    this.setOgLocaleAlternates(lang);
    const DEFAULT_OG = 'https://ceylonjojotravels.com/assets/images/brand/og-default.png';
    this.meta.updateTag({ property: 'og:image', content: DEFAULT_OG });
    this.meta.updateTag({ name: 'twitter:image', content: DEFAULT_OG });
    this.meta.updateTag({ name: 'twitter:site', content: '@ceylon_jojo_travels' });
    this.setCanonical(canonical);
    this.setHtmlLang(lang);
    this.setGuideHreflang(guideId);
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.clearJsonLd();
    const orgId = 'https://ceylonjojotravels.com/#organization';
    const websiteId = 'https://ceylonjojotravels.com/#website';
    this.upsertJsonLd('organization', {
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      '@id': orgId,
      name: 'Ceylon Jojo Travels',
      url: 'https://ceylonjojotravels.com',
    });
    this.upsertJsonLd('website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': websiteId,
      url: 'https://ceylonjojotravels.com',
      name: 'Ceylon Jojo Travels',
      publisher: { '@id': orgId },
    });

    const guidesName =
      this.transloco.translate('nav.guides', {}, 'common') || 'Travel guides';
    const homeName = this.transloco.translate('nav.home', {}, 'common') || 'Home';
    this.upsertJsonLd('breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: homeName,
          item: this.localizedRouter.absoluteUrlFor('home', { lang }),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: guidesName,
          item: this.localizedRouter.absoluteUrlFor('guides', { lang }),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: title,
          item: canonical,
        },
      ],
    });

    this.upsertJsonLd('article', {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      dateModified: lastUpdated || undefined,
      mainEntityOfPage: canonical,
      author: { '@id': orgId },
      publisher: { '@id': orgId },
      inLanguage: htmlLangFor(lang),
    });

    if (faq?.length) {
      this.upsertJsonLd('faq', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }
  }

  async applyPageSeo(options: {
    routeId: RouteId;
    lang: AppLang;
    tourTitle?: string;
    tourDescription?: string;
    tourId?: TourId;
    filecode?: string;
    tourJsonLd?: TourJsonLdInput;
  }): Promise<void> {
    const { routeId, lang, tourTitle, tourDescription, tourId, filecode, tourJsonLd } = options;

    try {
      await firstValueFrom(this.transloco.load(`seo/${lang}`));
      await firstValueFrom(this.transloco.load(`common/${lang}`));
    } catch {
      /* ignore missing packs */
    }

    const mappedTourTitle = tourId ? this.readSeoKey(`tour.${tourId}`, 'title', lang) : '';
    const mappedTourDescription = tourId ? this.readSeoKey(`tour.${tourId}`, 'description', lang) : '';
    const pageTitle =
      mappedTourTitle || tourTitle || this.readSeoKey(routeId, 'title', lang) || 'Ceylon Jojo Travels';
    const pageDescription =
      mappedTourDescription || tourDescription || this.readSeoKey(routeId, 'description', lang) || '';

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: pageDescription });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: pageDescription });
    this.meta.updateTag({ property: 'og:type', content: tourId ? 'product' : 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: pageDescription });

    const canonical = this.localizedRouter.absoluteUrlFor(routeId, {
      lang,
      tourId,
      filecode,
    });

    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:locale', content: this.ogLocale(lang) });
    this.meta.updateTag({ property: 'og:site_name', content: 'Ceylon Jojo Travels' });
    this.setOgLocaleAlternates(lang);
    const DEFAULT_OG = 'https://ceylonjojotravels.com/assets/images/brand/og-default.png';
    const imageSrc = tourJsonLd?.image
      ? tourJsonLd.image.startsWith('http')
        ? tourJsonLd.image
        : `https://ceylonjojotravels.com/${tourJsonLd.image.replace(/^\//, '')}`
      : DEFAULT_OG;
    this.meta.updateTag({ property: 'og:image', content: imageSrc });
    this.meta.updateTag({ name: 'twitter:image', content: imageSrc });
    this.meta.updateTag({ name: 'twitter:site', content: '@ceylon_jojo_travels' });

    this.setCanonical(canonical);
    this.setHtmlLang(lang);
    this.setHreflang(routeId, tourId, filecode);
    this.meta.updateTag({
      name: 'robots',
      content: routeId === 'booking' || routeId === 'bookingSuccess' ? 'noindex, nofollow' : 'index, follow',
    });

    this.applyJsonLd({
      routeId,
      lang,
      canonical,
      pageTitle,
      pageDescription,
      tourId,
      tourJsonLd,
    });
  }

  /** Soft-404 / unknown paths: keep out of the index. */
  applyNotFoundSeo(): void {
    const nfTitle = this.transloco.translate('notFound.title', {}, 'common');
    const nfCopy = this.transloco.translate('notFound.copy', {}, 'common');
    const ok = (v: string, key: string) => !!v && !v.endsWith(key);
    this.title.setTitle(`${ok(nfTitle, 'notFound.title') ? nfTitle : 'Page not found'} | Ceylon Jojo Travels`);
    this.meta.updateTag({
      name: 'description',
      content: ok(nfCopy, 'notFound.copy') ? nfCopy : 'This page does not exist on Ceylon JOJO Travels.',
    });
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    this.clearJsonLd();
    this.document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
    this.document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  }

  private applyJsonLd(opts: {
    routeId: RouteId;
    lang: AppLang;
    canonical: string;
    pageTitle: string;
    pageDescription: string;
    tourId?: TourId;
    tourJsonLd?: TourJsonLdInput;
  }): void {
    this.clearJsonLd();

    const orgId = 'https://ceylonjojotravels.com/#organization';
    const websiteId = 'https://ceylonjojotravels.com/#website';

    this.upsertJsonLd('organization', {
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      '@id': orgId,
      name: 'Ceylon Jojo Travels',
      url: 'https://ceylonjojotravels.com',
      description: this.readSeoKey('org', 'description', opts.lang) || undefined,
      logo: 'https://ceylonjojotravels.com/assets/images/brand/logo-112.png',
      email: 'ceylonjojotravels@gmail.com',
      telephone: '+94704293585',
      knowsLanguage: AVAILABLE_LANGS.map(htmlLangFor),
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
      makesOffer: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: this.readSchemaText('schema.offer.chauffeur', opts.lang, 'Private chauffeur guide Sri Lanka') } },
        { '@type': 'Offer', itemOffered: { '@type': 'TouristTrip', name: this.readSchemaText('schema.offer.packages', opts.lang, 'Sri Lanka private tour packages') } },
      ],
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'LK',
        addressLocality: 'Kalutara',
        streetAddress: 'No 111/3, Dediyawala Rd, Maha Waskaduwa',
      },
      sameAs: [
        'https://www.facebook.com/ceylonjojotravels/',
        'https://www.instagram.com/ceylon_jojo_travels',
        'https://www.tripadvisor.com/Attraction_Review-g304136-d34039344-Reviews-Ceylon_JoJo_Travels-Kalutara_Western_Province.html',
      ],
    });

    this.upsertJsonLd('website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': websiteId,
      url: 'https://ceylonjojotravels.com',
      name: 'Ceylon Jojo Travels',
      publisher: { '@id': orgId },
      inLanguage: AVAILABLE_LANGS.map(htmlLangFor),
      // No SearchAction with ?q= — that invents filter URLs Google discovers.
    });

    const crumbs = this.buildBreadcrumbs(opts.routeId, opts.lang, opts.tourId, opts.pageTitle);
    this.upsertJsonLd('breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: c.item,
      })),
    });

    if (opts.routeId === 'guides') {
      this.upsertJsonLd('guides', {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: opts.pageTitle,
        description: opts.pageDescription,
        url: opts.canonical,
        isPartOf: { '@id': websiteId },
        about: {
          '@type': 'TouristTrip',
          name: this.readSchemaText('schema.guidesAbout', opts.lang, 'Private Sri Lanka tours with chauffeur guides'),
          touristType: this.readSchemaText('schema.touristType', opts.lang, 'Leisure travelers'),
        },
      });
    }

    if (opts.routeId === 'testimonials') {
      // Do not emit AggregateRating here — review counts must match visible,
      // verified data (TripAdvisor). Fabricated reviewCount triggers rich-result issues.
      this.upsertJsonLd('testimonials', {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: opts.pageTitle,
        description: opts.pageDescription,
        url: opts.canonical,
        isPartOf: { '@id': websiteId },
        about: { '@id': orgId },
      });
    }

    if (opts.tourId && opts.tourJsonLd) {
      const tour = opts.tourJsonLd;
      const product: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': ['Product', 'TouristTrip'],
        name: opts.pageTitle,
        description: tour.description || tour.overview || opts.pageDescription,
        brand: { '@id': orgId },
        url: opts.canonical,
        touristType: this.readSchemaText('schema.touristType', opts.lang, 'Leisure travelers'),
      };
      if (tour.duration) {
        product['itinerary'] = {
          '@type': 'ItemList',
          name: `${(tour.title || '').split('|')[0].trim()} – ${this.readSchemaText('schema.itinerary', opts.lang, 'itinerary')}`,
          description: tour.duration,
        };
      }
      if (tour.image) {
        product['image'] = tour.image.startsWith('http')
          ? tour.image
          : `https://ceylonjojotravels.com/${tour.image.replace(/^\//, '')}`;
      }
      if (typeof tour.price === 'number' && tour.price > 0) {
        product['offers'] = {
          '@type': 'Offer',
          priceCurrency: 'USD',
          price: tour.price,
          availability: 'https://schema.org/InStock',
          url: opts.canonical,
          priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
          seller: { '@id': orgId },
        };
      }
      if (tour.aggregateRating) {
        product['aggregateRating'] = {
          '@type': 'AggregateRating',
          ratingValue: tour.aggregateRating.ratingValue,
          reviewCount: tour.aggregateRating.reviewCount,
          bestRating: 5,
          worstRating: 1,
        };
      }
      if (tour.reviews?.length) {
        product['review'] = tour.reviews.map((r) => ({
          '@type': 'Review',
          author: { '@type': 'Person', name: r.author },
          reviewBody: r.reviewBody,
          reviewRating: {
            '@type': 'Rating',
            ratingValue: r.ratingValue ?? 5,
            bestRating: 5,
          },
        }));
      }
      this.upsertJsonLd('tour', product);

      if (tour.faq?.length) {
        this.upsertJsonLd('faq', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tour.faq.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      }
    }
  }

  private buildBreadcrumbs(
    routeId: RouteId,
    lang: AppLang,
    tourId: TourId | undefined,
    pageTitle: string,
  ): Array<{ name: string; item: string }> {
    const homeName =
      this.transloco.translate('nav.home', {}, 'common') ||
      this.readCommonFallback('nav.home') ||
      'Home';
    const crumbs: Array<{ name: string; item: string }> = [
      {
        name: homeName,
        item: this.localizedRouter.absoluteUrlFor('home', { lang }),
      },
    ];

    if (routeId === 'home') {
      return crumbs;
    }

    if (tourId) {
      const toursName =
        this.transloco.translate('nav.tours', {}, 'common') ||
        this.readCommonFallback('nav.tours') ||
        'Tours';
      crumbs.push({
        name: toursName,
        item: this.localizedRouter.absoluteUrlFor('tours', { lang }),
      });
      crumbs.push({
        name: pageTitle,
        item: this.localizedRouter.absoluteUrlFor('tours', { lang, tourId }),
      });
      return crumbs;
    }

    crumbs.push({
      name: pageTitle,
      item: this.localizedRouter.absoluteUrlFor(routeId, { lang }),
    });
    return crumbs;
  }

  private readCommonFallback(key: string): string {
    const translation = this.transloco.getTranslation(`common/${this.transloco.getActiveLang()}`);
    return translation?.[key] ? String(translation[key]) : '';
  }

  private clearJsonLd(): void {
    this.document
      .querySelectorAll(`script[${JSON_LD_ATTR}]`)
      .forEach((el) => el.parentNode?.removeChild(el));
  }

  private upsertJsonLd(id: string, data: Record<string, unknown>): void {
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(JSON_LD_ATTR, id);
    script.text = JSON.stringify(data);
    this.document.head.appendChild(script);
  }

  /** Plain schema.org label from the seo pack, so structured data matches the page language. */
  private readSchemaText(key: string, lang: AppLang, fallback: string): string {
    const translation = this.transloco.getTranslation(`seo/${lang}`);
    const value = translation?.[key];
    return value ? String(value) : fallback;
  }

  private readSeoKey(routeId: string, field: 'title' | 'description', lang?: AppLang): string {
    const key = `${routeId}.${field}`;
    const packLang = lang || this.transloco.getActiveLang();
    const translation = this.transloco.getTranslation(`seo/${packLang}`);
    if (translation?.[key]) {
      return String(translation[key]);
    }
    const scoped = this.transloco.translate(key, {}, 'seo');
    if (scoped && scoped !== key) {
      return scoped;
    }
    return '';
  }

  private setHtmlLang(lang: AppLang): void {
    this.document.documentElement.lang = htmlLangFor(lang);
    this.document.documentElement.dir = isRtlLang(lang) ? 'rtl' : 'ltr';
    this.meta.updateTag({ httpEquiv: 'content-language', content: htmlLangFor(lang) });
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setHreflang(routeId: RouteId, tourId?: TourId, filecode?: string): void {
    this.document.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => el.remove());

    for (const lang of AVAILABLE_LANGS) {
      const href = this.localizedRouter.absoluteUrlFor(routeId, { lang, tourId, filecode });
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', htmlLangFor(lang));
      link.setAttribute('href', href);
      this.document.head.appendChild(link);
    }

    const enHref = this.localizedRouter.absoluteUrlFor(routeId, { lang: 'en', tourId, filecode });
    this.appendEnglishRegions(enHref);

    const xDefault = this.document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute(
      'href',
      this.localizedRouter.absoluteUrlFor(routeId, { lang: 'en', tourId, filecode }),
    );
    this.document.head.appendChild(xDefault);
  }

  /**
   * The English pages also serve the UK, USA, Australia and New Zealand: same URL,
   * extra regional hreflang tags so Google shows /en there with confidence.
   */
  private appendEnglishRegions(enHref: string): void {
    for (const region of ENGLISH_REGIONS) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', region);
      link.setAttribute('href', enHref);
      this.document.head.appendChild(link);
    }
  }

  /** Only emit hreflang for locales that have a ready guide translation. */
  private setGuideHreflang(guideId: GuideId): void {
    this.document.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => el.remove());

    for (const lang of AVAILABLE_LANGS) {
      if (!isGuideReady(guideId, lang)) continue;
      const href = this.localizedRouter.absoluteUrlFor('guides', { lang, guideId });
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', htmlLangFor(lang));
      link.setAttribute('href', href);
      this.document.head.appendChild(link);
    }

    const enHref = this.localizedRouter.absoluteUrlFor('guides', {
      lang: 'en',
      guideId,
    });
    this.appendEnglishRegions(enHref);

    const xDefault = this.document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute('href', enHref);
    this.document.head.appendChild(xDefault);
  }

  private ogLocale(lang: AppLang): string {
    const map: Record<AppLang, string> = {
      en: 'en_GB',
      de: 'de_DE',
      fr: 'fr_FR',
      it: 'it_IT',
      es: 'es_ES',
      pl: 'pl_PL',
      ru: 'ru_RU',
      ar: 'ar_AR',
      'zh-hk': 'zh_HK',
      ja: 'ja_JP',
    };
    return map[lang];
  }

  private setOgLocaleAlternates(current: AppLang): void {
    this.document
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((el) => el.parentNode?.removeChild(el));

    for (const lang of AVAILABLE_LANGS) {
      if (lang === current) continue;
      const meta = this.document.createElement('meta');
      meta.setAttribute('property', 'og:locale:alternate');
      meta.setAttribute('content', this.ogLocale(lang));
      this.document.head.appendChild(meta);
    }
  }
}
