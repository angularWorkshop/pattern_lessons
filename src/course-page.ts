export interface Course {
  id: string;
  title: string;
  lessons: number;
}

export type LoadCourse = (courseId: string, locale: 'ru' | 'en') => Promise<Course>;

// The page takes any function with the LoadCourse signature: plain or decorated.
export async function openCoursePage(load: LoadCourse, courseId: string): Promise<string> {
  const course = await load(courseId, 'en');
  return `${course.title} (${course.lessons} lessons)`;
}
