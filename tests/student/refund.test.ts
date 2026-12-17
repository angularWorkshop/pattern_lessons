import { calculateRefund } from '../../src/refund.js';
import { cases } from './refund.cases.js';

// Runs your checks from refund.cases.ts against the real calculateRefund.
describe('your checks on the real calculateRefund', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/refund.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(calculateRefund));
  }
});
