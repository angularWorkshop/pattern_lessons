import type { CourseListViewModel, CourseRepository } from './courses';

// The old page: it loads data, filters and formats in one place.
// It can be checked only together with a repository. Do not change this file.
export class CoursePage {
  constructor(
    private readonly repository: CourseRepository,
    private readonly userId: string,
  ) {}

  async render(query: string): Promise<CourseListViewModel> {
    try {
      const courses = await this.repository.list();
      const progress = await this.repository.progressFor(this.userId);
      const text = query.trim().toLowerCase();
      const visible = courses.filter((c) => c.title.toLowerCase().includes(text));
      const items = visible.map((c) => {
        const percent = progress[c.id] ?? 0;
        let progressLabel = `${percent}% done`;
        if (percent === 0) progressLabel = 'Not started';
        if (percent === 100) progressLabel = 'Completed';
        return { id: c.id, title: c.title, progressLabel };
      });
      let empty: string | null = null;
      if (courses.length === 0) empty = 'No courses yet';
      else if (items.length === 0) empty = `No courses match "${query.trim()}"`;
      return { title: `Courses (${items.length})`, items, empty };
    } catch {
      return { title: 'Courses', items: [], empty: 'Could not load courses' };
    }
  }
}
