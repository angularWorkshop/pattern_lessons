import { describe, it } from 'vitest';
import { courseListView } from '../../src/course-list-view';
import { cases } from './course-list-view.cases';

// Runs your checks from course-list-view.cases.ts against the real courseListView.
describe('your checks on the real courseListView', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/course-list-view.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(courseListView));
  }
});
