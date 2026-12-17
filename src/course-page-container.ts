import { courseListView } from './course-list-view';
import type { CourseListProps, CourseListViewModel, CourseRepository } from './courses';

export interface CoursePageDeps {
  repository: CourseRepository;
  userId: string;
}

export async function loadCoursePage(deps: CoursePageDeps, query: string): Promise<CourseListProps> {
  try {
    const [courses, progressByCourse] = await Promise.all([
      deps.repository.list(),
      deps.repository.progressFor(deps.userId),
    ]);
    return { courses, progressByCourse, query, failed: false };
  } catch {
    return { courses: [], progressByCourse: {}, query, failed: true };
  }
}

export async function openCoursePage(deps: CoursePageDeps, query: string): Promise<CourseListViewModel> {
  return courseListView(await loadCoursePage(deps, query));
}
