import { courseListView } from '../../../src/course-list-view';
import type { CourseListProps, CourseListViewModel } from '../../../src/courses';

// Broken versions of courseListView. Each has one real bug; your checks must catch every one.

export type CourseListView = (props: CourseListProps) => CourseListViewModel;

export const missingProgressAsZeroDone: CourseListView = (props) => {
  const view = courseListView(props);
  return {
    ...view,
    items: view.items.map((item) =>
      item.id in props.progressByCourse ? item : { ...item, progressLabel: '0% done' },
    ),
  };
};

export const caseSensitiveSearch: CourseListView = (props) => {
  const query = props.query.trim();
  const view = courseListView({ ...props, query: '' });
  if (props.failed || props.courses.length === 0) return courseListView(props);
  const items = view.items.filter((item) => item.title.includes(query));
  return {
    title: `Courses (${items.length})`,
    items,
    empty: items.length === 0 ? `No courses match "${query}"` : null,
  };
};

export const titleCountsEveryCourse: CourseListView = (props) => {
  const view = courseListView(props);
  return props.failed ? view : { ...view, title: `Courses (${props.courses.length})` };
};

export const noMatchLooksLikeEmptyCatalog: CourseListView = (props) => {
  const view = courseListView(props);
  return view.empty?.startsWith('No courses match') ? { ...view, empty: 'No courses yet' } : view;
};

export const loadErrorIgnored: CourseListView = (props) => courseListView({ ...props, failed: false });
