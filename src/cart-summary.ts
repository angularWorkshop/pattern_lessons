import { formatPrice } from './price-format';
import type { CartItem } from './types';

export function cartSummary(items: CartItem[]): string {
  if (items.length === 0) return 'Cart is empty';
  const total = items.reduce((sum, item) => sum + item.priceKopecks, 0);
  const count = items.length === 1 ? '1 course' : `${items.length} courses`;
  return `${count}, total ${formatPrice(total)}`;
}
