import { expectTypeOf } from 'vitest';
import { renderBar } from '../../src/progress-bar';
import { ProgressPercent } from '../../src/progress-percent';
import { overallProgress } from '../../src/progress-summary';

const percent = ProgressPercent.of(42);

// A percent is created only through of() or fromCounts(), where the checks are.
// @ts-expect-error the constructor is private
new ProgressPercent(42);

// A plain number is not a percent.
// @ts-expect-error renderBar takes a ProgressPercent, not a number
renderBar(42);

// An object that only looks like a percent is not one either.
const lookalike = { value: 42, isComplete: () => false, equals: () => false, toString: () => '42%' };
// @ts-expect-error a lookalike object is not a ProgressPercent
renderBar(lookalike);

// The value is read-only.
// @ts-expect-error value cannot be assigned
percent.value = 50;

expectTypeOf(percent.value).toEqualTypeOf<number>();
expectTypeOf(ProgressPercent.fromCounts).returns.toEqualTypeOf<ProgressPercent>();
expectTypeOf(overallProgress).returns.toEqualTypeOf<ProgressPercent>();
