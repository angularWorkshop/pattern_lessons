import { PriceFormatterFactory, type PriceFormatter } from './price-format';
import type { CardPrice, CourseForCard } from './types';

// TODO: the card does not need a formatter object. Call the price function directly.
export function courseCardPrice(
  course: CourseForCard,
  formatter: PriceFormatter = PriceFormatterFactory.create(),
): CardPrice {
  const discount = course.discountPercent ?? 0;
  if (discount === 0) {
    return { current: formatter.configure({ hideKopecks: false }).format(course.priceKopecks), old: null };
  }
  const current = Math.round((course.priceKopecks * (100 - discount)) / 100);
  return {
    current: formatter.configure({ hideKopecks: false }).format(current),
    old: formatter.configure({ hideKopecks: true }).format(course.priceKopecks),
  };
}
