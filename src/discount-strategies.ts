import type { DiscountStrategies } from './checkout';

export const discountStrategies: DiscountStrategies = {
  percent: (cart, percent) => Math.round((cart.subtotal * percent) / 100),
  fixed: (_cart, amount) => amount,
  student: (cart, cap) => Math.min(Math.round(cart.subtotal * 0.3), cap),
  bundle: (cart, percent) => (cart.items >= 3 ? Math.round((cart.subtotal * percent) / 100) : 0),
};
