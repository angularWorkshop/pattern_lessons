import type { CourseListProps, CourseListViewModel } from './courses';

// TODO: build what the course list shows from plain props only:
// no repository, no promises, the same props give the same result.
export function courseListView(props: CourseListProps): CourseListViewModel {
  void props;
  throw new Error('Not implemented: courseListView');
}
