import type { CalculateDiscount, DiscountStrategies } from './checkout';

export function createDiscountCalculator(strategies: DiscountStrategies): CalculateDiscount {
  return (cart, promo) => {
    if (promo === null) return { discount: 0, total: cart.subtotal };

    const strategy = Object.hasOwn(strategies, promo.kind) ? strategies[promo.kind] : undefined;
    if (strategy === undefined) throw new Error(`Unknown promo kind: ${promo.kind}`);

    const discount = Math.min(Math.max(strategy(cart, promo.value), 0), cart.subtotal);
    return { discount, total: cart.subtotal - discount };
  };
}
