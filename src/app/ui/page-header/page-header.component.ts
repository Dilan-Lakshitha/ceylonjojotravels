import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';

export interface BreadcrumbItem {
  label: string;
  link?: any[];
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslocoModule],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.css',
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() crumbs: BreadcrumbItem[] = [];
  /** False when the page has its own <h1> (e.g. guide articles) to keep one H1 per page. */
  @Input() titleAsH1 = true;
}
