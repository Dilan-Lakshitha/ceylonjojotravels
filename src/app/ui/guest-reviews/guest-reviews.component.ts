import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { LocalizedRouterService } from '../../i18n/localized-router.service';
import { TourId } from '../../i18n/tour-slug-map';
import {
  GOOGLE_REVIEWS_URL,
  GUEST_REVIEWS,
  GuestReview,
  REVIEW_SCORES,
  ReviewSource,
  TRIPADVISOR_URL,
} from './guest-reviews.data';

type Filter = 'all' | ReviewSource;

interface ReviewView extends GuestReview {
  flagCode: string | null;
  countryName: string;
  dateLabel: string;
  travelledLabel: string;
  languageName: string;
  tourLink: any[] | null;
  long: boolean;
}

const SITE_TOURS: ReadonlySet<string> = new Set(['2-day-ella-yala-private-tour-sri-lanka', '7-day-sri-lanka-tour']);

/**
 * Real guest reviews from Google and Tripadvisor (data in guest-reviews.data.ts).
 * Rendered on the server, so the review text is in the HTML for search engines.
 */
@Component({
  selector: 'app-guest-reviews',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './guest-reviews.component.html',
  styleUrl: './guest-reviews.component.css',
})
export class GuestReviewsComponent implements OnInit, OnChanges {
  private readonly localizedRouter = inject(LocalizedRouterService);

  /** Section heading. Leave empty to use the default "What our guests say". */
  @Input() heading = '';
  /** How many reviews to show at first. */
  @Input() limit = 6;
  /** On a tour page: show reviews of this tour first. */
  @Input() tour: TourId | null = null;
  /** Show All / Tripadvisor / Google tabs and a "Show more" button (testimonials page). */
  @Input() browsable = false;
  /** Show a link to the testimonials page under the cards. */
  @Input() showAllLink = true;

  readonly tripadvisorUrl = TRIPADVISOR_URL;
  readonly googleUrl = GOOGLE_REVIEWS_URL;
  readonly scores = REVIEW_SCORES;
  readonly stars = [1, 2, 3, 4, 5];
  readonly counts = {
    all: GUEST_REVIEWS.length,
    tripadvisor: GUEST_REVIEWS.filter((r) => r.source === 'tripadvisor').length,
    google: GUEST_REVIEWS.filter((r) => r.source === 'google').length,
  };

  filter: Filter = 'all';
  shown = 6;
  expanded = new Set<string>();
  testimonialsLink: any[] = ['/', 'en', 'customer-testimonials'];
  lang = 'en';
  private all: ReviewView[] = [];

  ngOnInit(): void {
    this.init();
  }

  ngOnChanges(): void {
    this.init();
  }

  private init(): void {
    this.lang = this.localizedRouter.currentLang();
    this.shown = this.limit;
    this.testimonialsLink = this.localizedRouter.commandsFor('testimonials');
    this.all = this.build();
  }

  get visible(): ReviewView[] {
    return this.filtered.slice(0, this.shown);
  }

  get filtered(): ReviewView[] {
    return this.filter === 'all' ? this.all : this.all.filter((r) => r.source === this.filter);
  }

  get hasMore(): boolean {
    return this.browsable && this.filtered.length > this.shown;
  }

  setFilter(f: Filter): void {
    this.filter = f;
    this.shown = this.limit;
  }

  showMore(): void {
    this.shown += this.limit;
  }

  toggle(id: string): void {
    if (this.expanded.has(id)) this.expanded.delete(id);
    else this.expanded.add(id);
    this.expanded = new Set(this.expanded);
  }

  score(v: number): string {
    const txt = v.toFixed(1);
    return ['en', 'ar', 'zh-hk', 'ja'].includes(this.lang) ? txt : txt.replace('.', ',');
  }

  trackById(_: number, r: ReviewView): string {
    return r.id;
  }

  private build(): ReviewView[] {
    const lang = this.lang;
    const regions = this.displayNames(lang, 'region');
    const languages = this.displayNames(lang, 'language');
    const monthYear = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' });

    let list = [...GUEST_REVIEWS];
    if (this.tour) {
      const mine = list.filter((r) => r.tour === this.tour);
      list = [...mine, ...list.filter((r) => r.tour !== this.tour)];
    }

    return list.map((r) => ({
      ...r,
      flagCode: r.country ? r.country.toLowerCase() : null,
      countryName: r.country ? regions?.of(r.country) ?? r.country : '',
      dateLabel: monthYear.format(new Date(r.date + 'T00:00:00Z')),
      travelledLabel: r.travelled ? monthYear.format(new Date(r.travelled + '-01T00:00:00Z')) : '',
      languageName: r.translatedFrom ? languages?.of(r.translatedFrom) ?? r.translatedFrom : '',
      tourLink: r.tour && SITE_TOURS.has(r.tour) ? this.localizedRouter.tourLinkCommands(r.tour as TourId) : null,
      long: r.text.length > 260,
    }));
  }

  private displayNames(lang: string, type: 'region' | 'language'): Intl.DisplayNames | null {
    try {
      return new Intl.DisplayNames([lang], { type });
    } catch {
      return null;
    }
  }
}
