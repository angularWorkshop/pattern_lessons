import type { Cart, CheckoutDeps, CheckoutResult, Customer, OrderTotals } from './types.js';

// TODO: this function checks the cart, prices it, saves the order, writes the receipt and sends it.
// Move each role into its own module (cart-validation.ts, pricing.ts, receipt.ts) and leave here
// only the order of steps. The result for the caller must stay exactly the same.
export async function checkout(cart: Cart, customer: Customer, deps: CheckoutDeps): Promise<CheckoutResult> {
  if (cart.items.length === 0) throw new Error('Cart is empty');
  for (const item of cart.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new Error(`Invalid quantity for ${item.courseId}`);
    if (item.priceCents < 0) throw new Error(`Invalid price for ${item.courseId}`);
  }

  let subtotal = 0;
  for (const item of cart.items) subtotal += item.priceCents * item.quantity;
  let discount = 0;
  if (cart.promoCode === 'STUDENT10') discount = Math.round(subtotal * 0.1);
  else if (cart.promoCode === 'WELCOME500') discount = Math.min(500, subtotal);
  else if (cart.promoCode !== undefined) throw new Error(`Unknown promo code: ${cart.promoCode}`);
  const rate = cart.country === 'DE' ? 0.19 : cart.country === 'UK' ? 0.2 : 0;
  const tax = Math.round((subtotal - discount) * rate);
  const totals: OrderTotals = { subtotal, discount, tax, total: subtotal - discount + tax };

  const { id } = await deps.orders.create({ customerId: customer.id, items: cart.items, totals });

  const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  const lines = [`Order ${id}`];
  for (const item of cart.items) lines.push(`${item.title} x${item.quantity}: ${money(item.priceCents * item.quantity)}`);
  if (totals.discount > 0) lines.push(`Discount: -${money(totals.discount)}`);
  lines.push(`Tax: ${money(totals.tax)}`);
  lines.push(`Total: ${money(totals.total)}`);
  const receipt = lines.join('\n');

  await deps.mailer.send(customer.email, `Your order ${id}`, receipt);
  return { orderId: id, receipt };
}
