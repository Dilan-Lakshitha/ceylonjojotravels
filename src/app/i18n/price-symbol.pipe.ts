import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

/**
 * All prices are in US dollars. In Hong Kong a bare "$" means HK$, so the
 * zh-hk pages show "US$" to avoid a customer reading US$938 as HK$938.
 *
 * Usage: {{ '$' | priceSymbol }}{{ amount | number: '1.0-0' }}
 */
const SYMBOL_BY_LANG: Record<string, string> = {
  'zh-hk': 'US$',
  ja: 'US$',
};

@Pipe({ name: 'priceSymbol', standalone: true, pure: false })
export class PriceSymbolPipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  transform(fallback = '$'): string {
    return SYMBOL_BY_LANG[this.transloco.getActiveLang()] ?? fallback;
  }
}
