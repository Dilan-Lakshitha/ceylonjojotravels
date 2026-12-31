import {
  ChangeDetectorRef,
  Component,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { TourCardComponent } from '../../ui/tour-card/tour-card.component';
import { DestinationCardComponent } from '../../ui/destination-card/destination-card.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ContactUsComponent } from '../../sharedComponents/contact-us-component/contact-us-component';
import { GuestReviewsComponent } from '../../ui/guest-reviews/guest-reviews.component';
import { BookDirectComponent } from '../../ui/book-direct/book-direct.component';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Subscription } from 'rxjs';
import { CountryService } from '../../Services/country.service';
import { TourPriceService } from '../../Services/tour-price.service';
import { TourContentService, TourCatalogItem } from '../../i18n/tour-content.service';
import { LocalizedRouterService } from '../../i18n/localized-router.service';
import { TourId } from '../../i18n/tour-slug-map';
import { environment } from '../../../../environment';

type PricedTour = TourCatalogItem & { price: number; link: any[] };

@Component({
  selector: 'app-home-page-component',
  standalone: true,
  imports: [
    CommonModule,
    TourCardComponent,
    DestinationCardComponent,
    RouterModule,
    ContactUsComponent,
    GuestReviewsComponent,
    BookDirectComponent,
    TranslocoModule,
  ],
  templateUrl: './home-page-component.html',
  styleUrl: './home-page-component.css',
})
export class HomePageComponent implements OnInit, OnDestroy {
  homecontact = true;
  dayTours: PricedTour[] = [];
  multiDayTours: PricedTour[] = [];
  currentIndex = 0;
  interval: any;
  userCountry = 'US';
  activeTab: 'multi' | 'day' = 'multi';
  pricesReady = false;
  destPricesReady = false;
  private readonly destFilecodes: Record<string, string> = {
    sigiriya: 'sigiriya-day-tour',
    ella: 'ella-day-tour',
    yala: '2-day-ella-yala-private-tour-sri-lanka',
    kandy: 'kandy-day-tour',
    dambulla: 'sigiriya-day-tour',
    galle: 'galle-day-tour',
  };
  private destPrices: Record<string, number> = {};
  /** Lazy guest collage thumbs (former hero collages). */
  readonly momentShots = [
    {
      jpg: 'assets/img/carousel/hero-1-experiences-moments-800.jpg',
      jpgSrcset:
        'assets/img/carousel/hero-1-experiences-moments-480.jpg 480w, assets/img/carousel/hero-1-experiences-moments-800.jpg 800w',
      webpSrcset:
        'assets/img/carousel/hero-1-experiences-moments-480.webp 480w, assets/img/carousel/hero-1-experiences-moments-800.webp 800w',
      altKey: 'moments.alt1',
    },
    {
      jpg: 'assets/img/carousel/hero-3-panorama-moments-800.jpg',
      jpgSrcset:
        'assets/img/carousel/hero-3-panorama-moments-480.jpg 480w, assets/img/carousel/hero-3-panorama-moments-800.jpg 800w',
      webpSrcset:
        'assets/img/carousel/hero-3-panorama-moments-480.webp 480w, assets/img/carousel/hero-3-panorama-moments-800.webp 800w',
      altKey: 'moments.alt2',
    },
    {
      jpg: 'assets/img/carousel/hero-4-beach-moments-800.jpg',
      jpgSrcset:
        'assets/img/carousel/hero-4-beach-moments-480.jpg 480w, assets/img/carousel/hero-4-beach-moments-800.jpg 800w',
      webpSrcset:
        'assets/img/carousel/hero-4-beach-moments-480.webp 480w, assets/img/carousel/hero-4-beach-moments-800.webp 800w',
      altKey: 'moments.alt3',
    },
    {
      jpg: 'assets/img/carousel/hero-5-safari-moments-800.jpg',
      jpgSrcset:
        'assets/img/carousel/hero-5-safari-moments-480.jpg 480w, assets/img/carousel/hero-5-safari-moments-800.jpg 800w',
      webpSrcset:
        'assets/img/carousel/hero-5-safari-moments-480.webp 480w, assets/img/carousel/hero-5-safari-moments-800.webp 800w',
      altKey: 'moments.alt4',
    },
    {
      jpg: 'assets/img/carousel/hero-6-temple-moments-800.jpg',
      jpgSrcset:
        'assets/img/carousel/hero-6-temple-moments-480.jpg 480w, assets/img/carousel/hero-6-temple-moments-800.jpg 800w',
      webpSrcset:
        'assets/img/carousel/hero-6-temple-moments-480.webp 480w, assets/img/carousel/hero-6-temple-moments-800.webp 800w',
      altKey: 'moments.alt5',
    },
  ];
  /** Homepage hero carousel slide (0–5). */
  heroSlideIndex = 0;
  private readonly heroSlideCount = 6;
  private heroTimer: ReturnType<typeof setTimeout> | null = null;
  private heroPaused = false;
  /** Keep slide 0 (preloaded LCP image) stable through first paint / lab LCP windows. */
  private readonly heroFirstRotateMs = 10000;
  private readonly heroRotateMs = 5000;
  contactLink: any[] = ['/', 'en', 'contact'];
  tour7Link: any[] = ['/', 'en', 'tours', '7-day-sri-lanka-tour'];
  tour8Link: any[] = ['/', 'en', 'tours', '8-day-sri-lanka-private-tour'];
  ellaLink: any[] = ['/', 'en', 'tours', 'ella-day-tour'];
  sigiriyaLink: any[] = ['/', 'en', 'tours', 'sigiriya-day-tour'];

  reviews = [
    {
      name: 'Sri Lanka With Roshan',
      date: 'April 28, 2025',
      comment:
        'We had a really wonderful time in Sri Lanka. We booked just the car with driver and made our own hotel bookings. The tour was quite in that it was...',
      photo: 'assets/img/testimonial-1.jpg',
      profession: 'XCOUNTRYTO',
      rating: 5,
    },
    {
      name: 'Unforgettable Experience!',
      date: 'April 28, 2025',
      comment:
        'Excellent trip with amazing and safe driver Roshan! We loved the landscape, the friendly people and the delicious...',
      photo: 'assets/img/testimonial-2.jpg',
      profession: 'JEN2SG',
      rating: 5,
    },
    {
      name: 'Wonderful Travel Experience',
      date: 'April 28, 2025',
      comment:
        'We are two Italian friends, we spent 10 days exploring Sri Lanka. Our driver, Kumara, was incredibly kind and professional...',
      photo: 'assets/img/testimonial-3.jpg',
      profession: 'MICHELA R',
      rating: 5,
    },
    {
      name: 'Family With Little Ones In Sri Lanka',
      date: 'April 27, 2025',
      comment:
        'We had Dhana as our driver for days and he was instrumental in us having a lovely holiday! Everything with the company was super easy...',
      photo: 'assets/img/testimonial-4.jpg',
      profession: 'JOANA V',
      rating: 5,
    },
  ];

  private readonly countryService = inject(CountryService);
  private readonly tourPrice = inject(TourPriceService);
  private readonly tourContent = inject(TourContentService);
  private readonly localizedRouter = inject(LocalizedRouterService);
  private readonly transloco = inject(TranslocoService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);
  private sub?: Subscription;
  private pricesLoaded = false;
  private pendingCatalog: { dayTours: TourCatalogItem[]; multiDayTours: TourCatalogItem[] } | null =
    null;

  customItineraryLink = `${environment.travellaAppUrl}/company/travella/login`;
  showPolishHomeBlock = false;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  ngOnInit(): void {
    this.contactLink = this.localizedRouter.commandsFor('contact');
    this.tour7Link = this.localizedRouter.tourLinkCommands('7-day-sri-lanka-tour');
    this.tour8Link = this.localizedRouter.tourLinkCommands('8-day-sri-lanka-private-tour');
    this.ellaLink = this.localizedRouter.tourLinkCommands('ella-day-tour');
    this.sigiriyaLink = this.localizedRouter.tourLinkCommands('sigiriya-day-tour');

    const lang = this.transloco.getActiveLang() || 'en';
    this.showPolishHomeBlock = lang === 'pl';
    this.transloco.load(`common/${lang}`).subscribe();
    this.transloco.load(`home/${lang}`).subscribe();
    this.transloco.load(`about/${lang}`).subscribe();
    this.transloco.load(`destinations/${lang}`).subscribe();

    if (isPlatformBrowser(this.platformId)) {
      this.autoSlide();
      // Hero stays on the LCP slide with dual CTAs; users advance manually.
      // Country lookup is not needed for first paint; defer until idle.
      this.whenIdle(() => {
        this.countryService.detectCountry().then((c) => {
          this.userCountry = c;
          void this.loadDestinationPrices();
          if (this.pricesLoaded && this.pendingCatalog) {
            void this.applyPrices(this.pendingCatalog);
          }
        });
      });
    }

    this.sub = this.tourContent.getCatalog().subscribe({
      next: (catalog) => {
        const day = catalog?.dayTours ?? [];
        const multi = catalog?.multiDayTours ?? [];
        this.pendingCatalog = { dayTours: day, multiDayTours: multi };
        // SSR + first paint: static US*.json map (same source as price files).
        this.dayTours = this.withStaticPrices(day);
        this.multiDayTours = this.withStaticPrices(multi);
        this.pricesReady = true;
        this.pricesLoaded = true;
        this.applyDestinationPricesFromStatic();
        this.cdr.markForCheck();
      },
    });
  }

  openItineraryBuilder(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.open(this.customItineraryLink, '_blank', 'noopener');
    }
  }

  get popularTours(): PricedTour[] {
    return [...this.dayTours, ...this.multiDayTours];
  }

  get toursLink(): any[] {
    return this.localizedRouter.commandsFor('tours');
  }

  destPrice(key: string): number {
    return this.destPrices[key] ?? 0;
  }

  setTab(tab: 'multi' | 'day') {
    this.activeTab = tab;
  }

  private async loadDestinationPrices(): Promise<void> {
    const entries = Object.entries(this.destFilecodes);
    const prices = await Promise.all(
      entries.map(async ([key, filecode]) => {
        const price = await this.tourPrice.getPersonPrice(filecode, this.userCountry);
        return [key, price] as const;
      }),
    );
    this.destPrices = Object.fromEntries(prices);
    this.destPricesReady = true;
    this.cdr.markForCheck();
  }

  nextHeroSlide(event?: Event): void {
    event?.preventDefault();
    this.heroSlideIndex = (this.heroSlideIndex + 1) % this.heroSlideCount;
    this.cdr.markForCheck();
  }

  prevHeroSlide(event?: Event): void {
    event?.preventDefault();
    this.heroSlideIndex =
      (this.heroSlideIndex - 1 + this.heroSlideCount) % this.heroSlideCount;
    this.cdr.markForCheck();
  }

  pauseHeroCarousel(): void {
    this.heroPaused = true;
    this.clearHeroTimer();
  }

  resumeHeroCarousel(): void {
    this.heroPaused = false;
    this.startHeroCarousel();
  }

  private startHeroCarousel(): void {
    if (!isPlatformBrowser(this.platformId) || this.heroPaused) {
      return;
    }
    this.clearHeroTimer();
    // Outside Angular zone so timers do not block hydration (NG0506).
    // First rotate is delayed so LCP stays on the preloaded slide-0 hero.
    this.ngZone.runOutsideAngular(() => {
      const schedule = (delayMs: number) => {
        this.heroTimer = setTimeout(() => {
          this.ngZone.run(() => this.nextHeroSlide());
          schedule(this.heroRotateMs);
        }, delayMs);
      };
      schedule(this.heroFirstRotateMs);
    });
  }

  private clearHeroTimer(): void {
    if (this.heroTimer) {
      clearTimeout(this.heroTimer);
      this.heroTimer = null;
    }
  }

  private withStaticPrices(tours: TourCatalogItem[]): PricedTour[] {
    return tours.map((tour) => {
      const tourId = (tour.filecode || tour.id) as TourId;
      return {
        ...tour,
        price: this.tourPrice.getPartyOfTwoTotalSync(tour.filecode),
        link: this.localizedRouter.tourLinkCommands(tourId),
      };
    });
  }

  private applyDestinationPricesFromStatic(): void {
    this.destPrices = Object.fromEntries(
      Object.entries(this.destFilecodes).map(([key, filecode]) => [
        key,
        this.tourPrice.getPartyOfTwoTotalSync(filecode),
      ]),
    );
    this.destPricesReady = true;
  }

  private async applyPrices(catalog: {
    dayTours: TourCatalogItem[];
    multiDayTours: TourCatalogItem[];
  }): Promise<void> {
    this.dayTours = await this.withPrices(catalog.dayTours);
    this.multiDayTours = await this.withPrices(catalog.multiDayTours);
    this.pricesLoaded = true;
    this.pricesReady = true;
    this.cdr.markForCheck();
  }

  private async withPrices(tours: TourCatalogItem[]): Promise<PricedTour[]> {
    return Promise.all(
      tours.map(async (tour) => {
        const price = await this.tourPrice.getPersonPrice(tour.filecode, this.userCountry);
        const tourId = (tour.filecode || tour.id) as TourId;
        return {
          ...tour,
          price,
          link: this.localizedRouter.tourLinkCommands(tourId),
        };
      }),
    );
  }

  private whenIdle(fn: () => void): void {
    const ric = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    if (typeof ric === 'function') {
      ric(fn, { timeout: 3500 });
    } else {
      setTimeout(fn, 2000);
    }
  }

  prev() {
    this.currentIndex =
      (this.currentIndex - 1 + this.reviews.length) % this.reviews.length;
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.reviews.length;
  }

  goTo(index: number) {
    this.currentIndex = index;
  }

  autoSlide() {
    this.ngZone.runOutsideAngular(() => {
      this.interval = setInterval(() => {
        this.ngZone.run(() => {
          this.next();
          this.cdr.markForCheck();
        });
      }, 5000);
    });
  }

  scrollToSection(sectionId: string) {
    if (isPlatformBrowser(this.platformId)) {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.clearHeroTimer();
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
