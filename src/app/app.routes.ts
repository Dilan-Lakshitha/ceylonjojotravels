import { Routes } from '@angular/router';
import { LayoutComponent } from './mainComponents/layout-component/layout-component';
import { langGuard } from './i18n/lang.guard';
import { canonicalSegmentGuard } from './i18n/canonical-segment.guard';
import {
  createBookingMatcher,
  createBookingSuccessMatcher,
  createSegmentMatcher,
  createTourDetailMatcher,
  createTourListMatcher,
} from './i18n/route-matchers';
import { tourIdResolver } from './i18n/tour-id.resolver';
import { LEGACY_TOUR_PATHS, TOUR_IDS, slugForTour } from './i18n/tour-slug-map';
import { GUIDE_IDS, LEGACY_GUIDE_SLUGS_BY_LANG, isGuideReady, slugForGuide } from './i18n/guide-slug-map';
import { homeI18nResolver, pageI18nResolver } from './i18n/page-i18n.resolver';
import { AVAILABLE_LANGS } from './i18n/language.constants';
import { LEGACY_SEGMENTS_BY_LANG, ROUTE_MAP, RouteId } from './i18n/route-map';

/** Flat / legacy tour paths → lang-correct canonicals (SPA backup for edge 301s). */
const legacyTourRedirects: Routes = (() => {
  const rules: Routes = Object.entries(LEGACY_TOUR_PATHS).map(([path, tourId]) => ({
    path,
    redirectTo: `/en/tours/${slugForTour(tourId, 'en')}`,
    pathMatch: 'full' as const,
  }));

  const seen = new Set(Object.keys(LEGACY_TOUR_PATHS));
  for (const tourId of TOUR_IDS) {
    for (const lang of AVAILABLE_LANGS) {
      const slug = slugForTour(tourId, lang);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      rules.push({
        path: slug,
        redirectTo: `/${lang}/${ROUTE_MAP.tours[lang]}/${slug}`,
        pathMatch: 'full' as const,
      });
    }
  }
  return rules;
})();

const segmentGuards = [canonicalSegmentGuard];

/** Explicit lang-correct paths so Angular SSR can prerender sitemap URLs. */
function explicitSegmentRoutes(
  routeId: RouteId,
  scopes: string[],
  loadComponent: NonNullable<Routes[number]['loadComponent']>,
): Routes {
  return AVAILABLE_LANGS.map((lang) => ({
    path: ROUTE_MAP[routeId][lang],
    loadComponent,
    canActivate: segmentGuards,
    resolve: { i18n: pageI18nResolver(scopes) },
    data: { routeId },
  }));
}

/** Guide articles: only locales with a ready slug (EN first; others after translation). */
const guideArticleRoutes: Routes = AVAILABLE_LANGS.flatMap((lang) =>
  GUIDE_IDS.filter((guideId) => isGuideReady(guideId, lang)).map((guideId) => ({
    path: `${ROUTE_MAP.guides[lang]}/${slugForGuide(guideId, lang)}`,
    loadComponent: () =>
      import('./sharedComponents/guide-article/guide-article.component').then(
        (m) => m.GuideArticleComponent,
      ),
    canActivate: segmentGuards,
    resolve: { i18n: pageI18nResolver(['common', 'seo', 'guides']) },
    data: { routeId: 'guides' as const, guideId },
  })),
);

/**
 * Retired guide paths (Russian Latin → Cyrillic; es/de/pl accents) → current
 * ones. Edge 301s in vercel.json do the real work; this covers client
 * navigation and the SPA fallback. Guides have no segment matcher.
 */
const legacyGuideRedirects: Routes = AVAILABLE_LANGS.flatMap((lang) => {
  const oldSegs = LEGACY_SEGMENTS_BY_LANG[lang]?.guides ?? [];
  const oldSlugs = Object.entries(LEGACY_GUIDE_SLUGS_BY_LANG[lang] ?? {});
  const currentSeg = ROUTE_MAP.guides[lang];
  const rules: Routes = [];
  for (const seg of [currentSeg, ...oldSegs]) {
    for (const [oldSlug, guideId] of oldSlugs) {
      rules.push({
        path: `${seg}/${oldSlug}`,
        redirectTo: `/${lang}/${currentSeg}/${slugForGuide(guideId, lang)}`,
        pathMatch: 'full' as const,
      });
    }
  }
  for (const seg of oldSegs) {
    for (const guideId of GUIDE_IDS) {
      rules.push({
        path: `${seg}/${slugForGuide(guideId, lang)}`,
        redirectTo: `/${lang}/${currentSeg}/${slugForGuide(guideId, lang)}`,
        pathMatch: 'full' as const,
      });
    }
    rules.push({ path: seg, redirectTo: `/${lang}/${currentSeg}`, pathMatch: 'full' as const });
  }
  return rules;
});

const guidesRoutes = explicitSegmentRoutes('guides', ['common', 'seo', 'guides'], () =>
  import('./sharedComponents/travel-guides/travel-guides').then((m) => m.TravelGuides),
);

const aboutRoutes = explicitSegmentRoutes('about', ['common', 'seo', 'about'], () =>
  import('./mainComponents/about-component/about-component').then((m) => m.AboutComponent),
);

const servicesRoutes = explicitSegmentRoutes('services', ['common', 'seo', 'services'], () =>
  import('./mainComponents/service-component/service-component').then((m) => m.ServiceComponent),
);

const destinationsRoutes = explicitSegmentRoutes(
  'destinations',
  ['common', 'seo', 'destinations'],
  () =>
    import('./sharedComponents/destination-component/destination-component').then(
      (m) => m.DestinationComponent,
    ),
);

const contactRoutes = explicitSegmentRoutes('contact', ['common', 'seo', 'contact'], () =>
  import('./sharedComponents/contact-us-component/contact-us-component').then(
    (m) => m.ContactUsComponent,
  ),
);

const testimonialsRoutes = explicitSegmentRoutes('testimonials', ['common', 'seo', 'testimonials'], () =>
  import('./sharedComponents/testimonial/testimonial').then((m) => m.Testimonial),
);

const toursListRoutes = explicitSegmentRoutes('tours', ['common', 'seo', 'tours'], () =>
  import('./mainComponents/tour-packages/tour-packages').then((m) => m.TourPackages),
);

/**
 * Explicit lang-correct tour detail paths for prerender.
 * Matcher below still catches wrong-lang slug combos for canonical redirects.
 */
const tourDetailRoutes: Routes = AVAILABLE_LANGS.flatMap((lang) =>
  TOUR_IDS.map((tourId) => ({
    path: `${ROUTE_MAP.tours[lang]}/${slugForTour(tourId, lang)}`,
    loadComponent: () =>
      import('./mainComponents/tour-detail-page/tour-detail-page.component').then(
        (m) => m.TourDetailPageComponent,
      ),
    canActivate: segmentGuards,
    resolve: { i18n: pageI18nResolver(['common', 'seo', 'tours']) },
    data: { routeId: 'tours' as const, tourId },
  })),
);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },

  { path: 'twodaytours', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'twodaytour', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'twodaystours', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'two-day-tours', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'two-days-tours', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'two-days-tour', redirectTo: '/en/tours/2-day-ella-kandy-private-tour', pathMatch: 'full' },
  { path: 'about-us', redirectTo: '/en/about-us', pathMatch: 'full' },
  { path: 'our-services', redirectTo: '/en/our-services', pathMatch: 'full' },
  { path: 'tour-packages', redirectTo: '/en/tours', pathMatch: 'full' },
  { path: 'contact-us', redirectTo: '/en/contact', pathMatch: 'full' },
  { path: 'destinations-sri-lanka', redirectTo: '/en/destinations', pathMatch: 'full' },
  { path: 'customer-testimonials', redirectTo: '/en/customer-testimonials', pathMatch: 'full' },
  { path: 'sri-lanka-travel-guides', redirectTo: '/en/travel-guides', pathMatch: 'full' },
  { path: 'restaurants-in-sri-lanka', redirectTo: '/en', pathMatch: 'full' },
  { path: 'booking/:filecode', redirectTo: '/en/booking/:filecode' },
  ...legacyTourRedirects,

  {
    path: ':lang',
    canActivate: [langGuard],
    component: LayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./mainComponents/home-page-component/home-page-component').then(
            (m) => m.HomePageComponent,
          ),
        resolve: { i18n: homeI18nResolver },
        data: { routeId: 'home' },
      },
      ...aboutRoutes,
      {
        matcher: createSegmentMatcher('about'),
        loadComponent: () =>
          import('./mainComponents/about-component/about-component').then((m) => m.AboutComponent),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'about']) },
        data: { routeId: 'about' },
      },
      ...servicesRoutes,
      {
        matcher: createSegmentMatcher('services'),
        loadComponent: () =>
          import('./mainComponents/service-component/service-component').then(
            (m) => m.ServiceComponent,
          ),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'services']) },
        data: { routeId: 'services' },
      },
      ...tourDetailRoutes,
      {
        matcher: createTourDetailMatcher(),
        loadComponent: () =>
          import('./mainComponents/tour-detail-page/tour-detail-page.component').then(
            (m) => m.TourDetailPageComponent,
          ),
        canActivate: segmentGuards,
        resolve: { tourId: tourIdResolver, i18n: pageI18nResolver(['common', 'seo', 'tours']) },
        data: { routeId: 'tours' },
      },
      ...toursListRoutes,
      {
        matcher: createTourListMatcher(),
        loadComponent: () =>
          import('./mainComponents/tour-packages/tour-packages').then((m) => m.TourPackages),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'tours']) },
        data: { routeId: 'tours' },
      },
      ...destinationsRoutes,
      {
        matcher: createSegmentMatcher('destinations'),
        loadComponent: () =>
          import('./sharedComponents/destination-component/destination-component').then(
            (m) => m.DestinationComponent,
          ),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'destinations']) },
        data: { routeId: 'destinations' },
      },
      {
        matcher: createBookingSuccessMatcher(),
        loadComponent: () =>
          import('./mainComponents/booking-success-page/booking-success-page.component').then(
            (m) => m.BookingSuccessPageComponent,
          ),
        canActivate: segmentGuards,
        data: { routeId: 'bookingSuccess' },
      },
      {
        matcher: createBookingMatcher(),
        loadComponent: () =>
          import('./sharedComponents/booking-component/booking-component').then(
            (m) => m.BookingComponent,
          ),
        canActivate: segmentGuards,
        data: { routeId: 'booking' },
      },
      ...contactRoutes,
      {
        matcher: createSegmentMatcher('contact'),
        loadComponent: () =>
          import('./sharedComponents/contact-us-component/contact-us-component').then(
            (m) => m.ContactUsComponent,
          ),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'contact']) },
        data: { routeId: 'contact' },
      },
      ...testimonialsRoutes,
      {
        matcher: createSegmentMatcher('testimonials'),
        loadComponent: () =>
          import('./sharedComponents/testimonial/testimonial').then((m) => m.Testimonial),
        canActivate: segmentGuards,
        resolve: { i18n: pageI18nResolver(['common', 'seo', 'testimonials']) },
        data: { routeId: 'testimonials' },
      },
      ...legacyGuideRedirects,
      ...guideArticleRoutes,
      ...guidesRoutes,
      {
        path: '**',
        loadComponent: () =>
          import('./sharedComponents/not-found/not-found.component').then(
            (m) => m.NotFoundComponent,
          ),
        data: { notFound: true },
      },
    ],
  },

  {
    path: '**',
    loadComponent: () =>
      import('./sharedComponents/not-found/not-found.component').then((m) => m.NotFoundComponent),
    data: { notFound: true },
  },
];
