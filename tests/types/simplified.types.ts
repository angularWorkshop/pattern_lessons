import { cartSummary } from '../../src/cart-summary';
import { courseCardPrice } from '../../src/course-card';
import { formatPrice, type PriceFormatOptions } from '../../src/price-format';
import type { CartItem, CourseForCard } from '../../src/types';

// @ts-expect-error the factory is removed
import { PriceFormatterFactory } from '../../src/price-format';
// @ts-expect-error the abstract class is removed
import { PriceFormatter } from '../../src/price-format';
// @ts-expect-error the only implementation is folded into formatPrice
import { RublePriceFormatter } from '../../src/price-format';
// @ts-expect-error the registry is removed
import { priceFormatterRegistry } from '../../src/price-format';

expectTypeOf(formatPrice).toEqualTypeOf<(kopecks: number, options?: PriceFormatOptions) => string>();
expectTypeOf(courseCardPrice).parameters.toEqualTypeOf<[course: CourseForCard]>();
expectTypeOf(cartSummary).parameters.toEqualTypeOf<[items: CartItem[]]>();
