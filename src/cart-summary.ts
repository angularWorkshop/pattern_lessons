import { PriceFormatterFactory, type PriceFormatter } from './price-format';
import type { CartItem } from './types';

// TODO: the cart does not need a formatter object either.
export function cartSummary(
  items: CartItem[],
  formatter: PriceFormatter = PriceFormatterFactory.create(),
): string {
  if (items.length === 0) return 'Cart is empty';
  const total = items.reduce((sum, item) => sum + item.priceKopecks, 0);
  const count = items.length === 1 ? '1 course' : `${items.length} courses`;
  return `${count}, total ${formatter.format(total)}`;
}
