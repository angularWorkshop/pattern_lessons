export interface PriceFormatOptions {
  hideKopecks?: boolean;
}

function groupThousands(rubles: number): string {
  return String(rubles).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatPrice(kopecks: number, options: PriceFormatOptions = {}): string {
  if (!Number.isInteger(kopecks)) {
    throw new Error(`Price must be a whole number of kopecks: ${kopecks}`);
  }
  if (kopecks < 0) {
    throw new Error(`Price cannot be negative: ${kopecks}`);
  }
  if (kopecks === 0) return 'Free';
  if (options.hideKopecks) {
    return `${groupThousands(Math.round(kopecks / 100))} ₽`;
  }
  const rubles = groupThousands(Math.floor(kopecks / 100));
  const rest = kopecks % 100;
  return rest === 0 ? `${rubles} ₽` : `${rubles},${String(rest).padStart(2, '0')} ₽`;
}
