import { validateCart } from './cart-validation.js';
import { priceCart } from './pricing.js';
import { formatReceipt } from './receipt.js';
import type { Cart, CheckoutDeps, CheckoutResult, Customer } from './types.js';

export async function checkout(cart: Cart, customer: Customer, deps: CheckoutDeps): Promise<CheckoutResult> {
  validateCart(cart);
  const totals = priceCart(cart);
  const { id } = await deps.orders.create({ customerId: customer.id, items: cart.items, totals });
  const receipt = formatReceipt(id, cart.items, totals);
  await deps.mailer.send(customer.email, `Your order ${id}`, receipt);
  return { orderId: id, receipt };
}
