import { httpReaderFactory, localReaderFactory } from '../reader-factories.js';
import { cases } from './progress-reader.cases.js';

// Runs your contract checks from progress-reader.cases.ts against both real readers.
describe.each([
  ['local storage reader', localReaderFactory],
  ['http reader', httpReaderFactory],
])('your contract on the %s', (_name, factory) => {
  if (cases.length === 0) it.todo('add checks to tests/student/progress-reader.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(factory));
  }
});
