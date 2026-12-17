import type { CartItem, OrderTotals } from './types.js';

// TODO: the receipt text from checkout(), moved here unchanged.
export function formatReceipt(orderId: string, items: CartItem[], totals: OrderTotals): string {
  throw new Error('Not implemented: formatReceipt');
}
