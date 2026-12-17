import type { courseListView } from '../../src/course-list-view';
import type { StudentCase } from '../student-case';

// TODO: pin down what the course list shows for different props.
// Each check is { name, run }; run receives the function to check, calls it with plain props
// and uses expect on the view model. The checks must pass on the real courseListView
// and catch each broken version in tests/unit/mutants/course-list-view.ts.
export const cases: StudentCase<typeof courseListView>[] = [];
