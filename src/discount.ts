import type { CalculateDiscount, Cart, DiscountStrategies, Priced, Promo } from './checkout';

// TODO: the same rules, but the calculator takes the strategies as a parameter and does not know their names.
export function createDiscountCalculator(strategies: DiscountStrategies): CalculateDiscount {
  throw new Error('Not implemented: createDiscountCalculator');
}

// The old calculation. Every new promo kind has meant one more case here.
// Move each case into src/discount-strategies.ts and delete this function.
export function calculateDiscount(cart: Cart, promo: Promo | null): Priced {
  if (promo === null) return { discount: 0, total: cart.subtotal };
  let discount: number;
  switch (promo.kind) {
    case 'percent':
      discount = Math.round((cart.subtotal * promo.value) / 100);
      break;
    case 'fixed':
      discount = promo.value;
      break;
    case 'student':
      discount = Math.min(Math.round(cart.subtotal * 0.3), promo.value);
      break;
    case 'bundle':
      discount = cart.items >= 3 ? Math.round((cart.subtotal * promo.value) / 100) : 0;
      break;
    default:
      throw new Error(`Unknown promo kind: ${promo.kind}`);
  }
  discount = Math.min(Math.max(discount, 0), cart.subtotal);
  return { discount, total: cart.subtotal - discount };
}
