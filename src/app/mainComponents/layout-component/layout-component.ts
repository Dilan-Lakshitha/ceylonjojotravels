import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { filter, Subscription } from 'rxjs';
import { ScrollToToComponent } from '../../sharedComponents/scroll-to-to-component/scroll-to-to-component';
import { LocalizedRouterService } from '../../i18n/localized-router.service';
import { AVAILABLE_LANGS, AppLang, isAppLang } from '../../i18n/language.constants';
import { TourContentService } from '../../i18n/tour-content.service';
import { TourId } from '../../i18n/tour-slug-map';

@Component({
  selector: 'app-layout-component',
  standalone: true,
  imports: [CommonModule, ScrollToToComponent, RouterModule, TranslocoModule],
  templateUrl: './layout-component.html',
  styleUrl: './layout-component.css',
})
export class LayoutComponent implements OnInit, OnDestroy {
  activeLang: AppLang = 'en';
  readonly langs = AVAILABLE_LANGS;
  navOpen = false;
  langMenuOpen = false;

  private readonly localizedRouter = inject(LocalizedRouterService);
  private readonly transloco = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly tourContent = inject(TourContentService);
  private readonly subs = new Subscription();

  homeLink: any[] = ['/', 'en'];
  toursLink: any[] = ['/', 'en', 'tours'];
  servicesLink: any[] = ['/', 'en', 'our-services'];
  aboutLink: any[] = ['/', 'en', 'about-us'];
  contactLink: any[] = ['/', 'en', 'contact'];
  destinationsLink: any[] = ['/', 'en', 'destinations'];
  guidesLink: any[] = ['/', 'en', 'travel-guides'];
  testimonialsLink: any[] = ['/', 'en', 'customer-testimonials'];
  tour7Link: any[] = ['/', 'en', 'tours', '7-day-sri-lanka-tour'];
  footerTours: Array<{ title: string; link: any[] }> = [];
  footerDayTours: Array<{ title: string; link: any[] }> = [];
  footerMultiTours: Array<{ title: string; link: any[] }> = [];
  readonly year = new Date().getFullYear();
  private catalogTours: Array<{ title: string; id: string }> = [];
  private catalogDayIds = new Set<string>();
  /** Crawlable alternate URLs for the current page (one per language). */
  langLinks: Record<AppLang, any[]> = {
    en: ['/', 'en'],
    de: ['/', 'de'],
    fr: ['/', 'fr'],
    it: ['/', 'it'],
    es: ['/', 'es'],
    pl: ['/', 'pl'],
    ru: ['/', 'ru'],
    ar: ['/', 'ar'],
    'zh-hk': ['/', 'zh-hk'],
    ja: ['/', 'ja'],
  };

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    this.activeLang = this.localizedRouter.currentLang();
    this.refreshLinks();
    this.subs.add(
      this.tourContent.getCatalog().subscribe((catalog) => {
        this.catalogDayIds = new Set((catalog.dayTours || []).map((x: any) => x.filecode || x.id));
        this.catalogTours = [...(catalog.dayTours || []), ...(catalog.multiDayTours || [])].map(
          (tour) => ({
            title: tour.title,
            id: tour.filecode || tour.id,
          }),
        );
        this.rebuildFooterTours();
      }),
    );
    this.subs.add(
      this.transloco.langChanges$.subscribe((lang) => {
        if (isAppLang(lang)) {
          this.activeLang = lang;
          this.refreshLinks();
        }
      }),
    );
    this.subs.add(
      this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
        this.refreshLangLinks();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  toggleNav(): void {
    this.navOpen = !this.navOpen;
    if (this.navOpen) {
      this.langMenuOpen = false;
    }
  }

  closeNav(): void {
    this.navOpen = false;
  }

  toggleLangMenu(): void {
    this.langMenuOpen = !this.langMenuOpen;
  }

  /** Persist preference when following a crawlable lang <a href>. */
  onLangNavigate(lang: AppLang): void {
    this.langMenuOpen = false;
    this.closeNav();
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('preferred_lang', lang);
    }
  }

  private refreshLinks(): void {
    const lang = this.activeLang;
    this.homeLink = this.localizedRouter.commandsFor('home', { lang });
    this.toursLink = this.localizedRouter.commandsFor('tours', { lang });
    this.servicesLink = this.localizedRouter.commandsFor('services', { lang });
    this.aboutLink = this.localizedRouter.commandsFor('about', { lang });
    this.contactLink = this.localizedRouter.commandsFor('contact', { lang });
    this.destinationsLink = this.localizedRouter.commandsFor('destinations', { lang });
    this.guidesLink = this.localizedRouter.commandsFor('guides', { lang });
    this.testimonialsLink = this.localizedRouter.commandsFor('testimonials', { lang });
    this.tour7Link = this.localizedRouter.tourLinkCommands('7-day-sri-lanka-tour', lang);
    this.rebuildFooterTours();
    this.refreshLangLinks();
  }

  private rebuildFooterTours(): void {
    this.footerTours = this.catalogTours.map((tour) => ({
      title: tour.title,
      link: this.localizedRouter.tourLinkCommands(tour.id as TourId, this.activeLang),
    }));
    const short = (title: string) => (title || '').split('|')[0].trim();
    const toLink = (tour: { title: string; id: string }) => ({
      title: short(tour.title),
      link: this.localizedRouter.tourLinkCommands(tour.id as TourId, this.activeLang),
    });
    this.footerDayTours = this.catalogTours.filter((x) => this.catalogDayIds.has(x.id)).map(toLink);
    this.footerMultiTours = this.catalogTours.filter((x) => !this.catalogDayIds.has(x.id)).map(toLink);
  }

  private refreshLangLinks(): void {
    const resolved = this.localizedRouter.resolveFromUrl(this.router.url);
    for (const lang of AVAILABLE_LANGS) {
      this.langLinks[lang] = resolved
        ? this.localizedRouter.commandsFor(resolved.routeId, {
            lang,
            tourId: resolved.tourId,
            filecode: resolved.filecode,
          })
        : ['/', lang];
    }
  }

  flagCode(lang: AppLang): string {
    if (lang === 'en') return 'us';
    if (lang === 'ar') return 'sa';
    if (lang === 'zh-hk') return 'hk';
    if (lang === 'ja') return 'jp';
    return lang;
  }

  langTitle(lang: AppLang): string {
    const titles: Record<AppLang, string> = {
      en: 'English',
      de: 'Deutsch',
      fr: 'Français',
      it: 'Italiano',
      es: 'Español',
      pl: 'Polski',
      ru: 'Русский',
      ar: 'العربية',
      'zh-hk': '中文（香港）',
      ja: '日本語',
    };
    return titles[lang];
  }
}
