import type { CourseListProps, CourseListViewModel, CourseRepository } from './courses';

export interface CoursePageDeps {
  repository: CourseRepository;
  userId: string;
}

// TODO: the container gets the data for the page and hands it to the list as props.
export async function loadCoursePage(deps: CoursePageDeps, query: string): Promise<CourseListProps> {
  void deps;
  void query;
  throw new Error('Not implemented: loadCoursePage');
}

export async function openCoursePage(deps: CoursePageDeps, query: string): Promise<CourseListViewModel> {
  void deps;
  void query;
  throw new Error('Not implemented: openCoursePage');
}
