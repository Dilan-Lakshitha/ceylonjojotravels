import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';

/**
 * "Book direct" benefits and free pickup areas.
 * Shown on the homepage and every tour page to turn OTA shoppers into direct bookings.
 */
@Component({
  selector: 'app-book-direct',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './book-direct.component.html',
  styleUrl: './book-direct.component.css',
})
export class BookDirectComponent {
  /** Optional tour name, added to the WhatsApp message. */
  @Input() tourName = '';

  readonly benefits = [
    { key: 'price', icon: 'fa-tags' },
    { key: 'pay', icon: 'fa-wallet' },
    { key: 'cancel', icon: 'fa-undo-alt' },
    { key: 'change', icon: 'fa-route' },
  ];

  readonly areas = ['area1', 'area2', 'area3', 'area4'];

  whatsappHref(message: string): string {
    const text = this.tourName ? `${message} ${this.tourName}` : message;
    return `https://wa.me/94704293585?text=${encodeURIComponent(text)}`;
  }
}
