import { formatCents, type CalculateDiscount, type Cart, type Promo } from './checkout';

export function checkoutSummary(cart: Cart, promo: Promo | null, calculate: CalculateDiscount): string[] {
  const { discount, total } = calculate(cart, promo);
  const lines = [`Subtotal: ${formatCents(cart.subtotal)}`];
  if (discount > 0) lines.push(`Discount: -${formatCents(discount)}`);
  lines.push(`Total: ${formatCents(total)}`);
  return lines;
}
