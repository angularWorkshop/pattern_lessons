import type { RefundCalculator } from '../../src/refund.js';
import type { StudentCase } from '../student-case.js';

// TODO: pin down what calculateRefund does now, including the parts that look strange.
// Each check is { name, run }; run receives the function to check and uses expect on its results.
// The checks must pass on the real function and catch each broken version in tests/unit/mutants/refund.ts.
export const cases: StudentCase<RefundCalculator>[] = [];
