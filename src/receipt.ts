import type { CartItem, OrderTotals } from './types.js';

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function formatReceipt(orderId: string, items: CartItem[], totals: OrderTotals): string {
  const lines = [`Order ${orderId}`];
  for (const item of items) lines.push(`${item.title} x${item.quantity}: ${money(item.priceCents * item.quantity)}`);
  if (totals.discount > 0) lines.push(`Discount: -${money(totals.discount)}`);
  lines.push(`Tax: ${money(totals.tax)}`);
  lines.push(`Total: ${money(totals.total)}`);
  return lines.join('\n');
}
