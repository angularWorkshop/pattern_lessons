# Simplify an overengineered module by removing an unnecessary pattern

Prices on course cards and in the cart go through a factory, an abstract class, its only implementation and a registry, all around one formatting job. The shared formatter in the registry also keeps options between calls. Fold the module into one `formatPrice` function, make the callers use it directly, and keep the formatting behavior the same.

## Files

- `src/price-format.ts` — `formatPrice`: simplify it, remove the factory, the classes and the registry
- `src/course-card.ts` — `courseCardPrice`: switch it to `formatPrice`
- `src/cart-summary.ts` — `cartSummary`: switch it to `formatPrice`
- `src/types.ts` — card and cart types, ready (do not change)
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)
- `tests/types/simplified.types.ts` — type checks for `tsc`: the removed names must be gone (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
