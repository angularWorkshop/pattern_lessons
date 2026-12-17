import { formatPrice } from './price-format';
import type { CardPrice, CourseForCard } from './types';

export function courseCardPrice(course: CourseForCard): CardPrice {
  const discount = course.discountPercent ?? 0;
  if (discount === 0) {
    return { current: formatPrice(course.priceKopecks), old: null };
  }
  const current = Math.round((course.priceKopecks * (100 - discount)) / 100);
  return {
    current: formatPrice(current),
    old: formatPrice(course.priceKopecks, { hideKopecks: true }),
  };
}
