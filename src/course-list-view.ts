import type { CourseListItem, CourseListProps, CourseListViewModel } from './courses';

function progressLabel(percent: number): string {
  if (percent === 0) return 'Not started';
  if (percent === 100) return 'Completed';
  return `${percent}% done`;
}

export function courseListView(props: CourseListProps): CourseListViewModel {
  if (props.failed) return { title: 'Courses', items: [], empty: 'Could not load courses' };

  const query = props.query.trim();
  const text = query.toLowerCase();
  const items: CourseListItem[] = props.courses
    .filter((course) => course.title.toLowerCase().includes(text))
    .map((course) => ({
      id: course.id,
      title: course.title,
      progressLabel: progressLabel(props.progressByCourse[course.id] ?? 0),
    }));

  let empty: string | null = null;
  if (props.courses.length === 0) empty = 'No courses yet';
  else if (items.length === 0) empty = `No courses match "${query}"`;

  return { title: `Courses (${items.length})`, items, empty };
}
