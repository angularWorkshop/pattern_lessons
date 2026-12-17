// TODO: four constructs here do one job: turn kopecks into a price string.
// Leave a single formatPrice function with the same output, and remove the rest.
// While you are here: a price shown after a discounted card sometimes loses its kopecks.

export interface PriceFormatOptions {
  hideKopecks?: boolean;
}

export abstract class PriceFormatter {
  protected options: PriceFormatOptions = {};

  configure(options: PriceFormatOptions): this {
    this.options = { ...this.options, ...options };
    return this;
  }

  format(kopecks: number): string {
    this.validate(kopecks);
    if (kopecks === 0) return 'Free';
    return this.render(kopecks);
  }

  protected validate(kopecks: number): void {
    if (!Number.isInteger(kopecks)) {
      throw new Error(`Price must be a whole number of kopecks: ${kopecks}`);
    }
    if (kopecks < 0) {
      throw new Error(`Price cannot be negative: ${kopecks}`);
    }
  }

  protected abstract render(kopecks: number): string;
}

export class RublePriceFormatter extends PriceFormatter {
  protected render(kopecks: number): string {
    if (this.options.hideKopecks) {
      return `${this.groupThousands(Math.round(kopecks / 100))} ₽`;
    }
    const rubles = this.groupThousands(Math.floor(kopecks / 100));
    const rest = kopecks % 100;
    return rest === 0 ? `${rubles} ₽` : `${rubles},${String(rest).padStart(2, '0')} ₽`;
  }

  private groupThousands(rubles: number): string {
    return String(rubles).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
}

class PriceFormatterRegistry {
  private readonly formatters = new Map<string, PriceFormatter>();

  register(currency: string, formatter: PriceFormatter): void {
    this.formatters.set(currency, formatter);
  }

  get(currency: string): PriceFormatter {
    const formatter = this.formatters.get(currency);
    if (!formatter) {
      throw new Error(`No price formatter for ${currency}`);
    }
    return formatter;
  }
}

export const priceFormatterRegistry = new PriceFormatterRegistry();
priceFormatterRegistry.register('RUB', new RublePriceFormatter());

export class PriceFormatterFactory {
  static create(currency = 'RUB'): PriceFormatter {
    return priceFormatterRegistry.get(currency);
  }
}

export function formatPrice(kopecks: number, options: PriceFormatOptions = {}): string {
  return PriceFormatterFactory.create().configure(options).format(kopecks);
}
