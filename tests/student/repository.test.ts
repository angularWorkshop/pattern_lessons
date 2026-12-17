import { implementations } from '../implementations';
import { cases } from './repository.cases';

// Runs your contract checks from repository.cases.ts against both repositories.
describe.each(implementations)('your contract checks on the %s repository', (_, create) => {
  if (cases.length === 0) it.todo('add checks to tests/student/repository.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(create));
  }
});
