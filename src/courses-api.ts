export interface ApiCourseDto {
  uuid: string;
  name: string;
  price_kopecks: number | null; // null or 0 means free
  lessons?: Array<{ id: string }>;
  start_date?: string; // 'YYYY-MM-DD', the course starts at midnight UTC
  difficulty: 1 | 2 | 3; // 1 beginner, 2 intermediate, 3 advanced
  media?: { cover?: string };
}

export interface ApiCoursePage {
  items: ApiCourseDto[];
  next_cursor: string | null; // null on the last page
}

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error_code: string };

// The client of the courses API. We do not own it and cannot change it.
export interface CoursesApi {
  getCourses(cursor: string | null): Promise<ApiResponse<ApiCoursePage>>;
  getCourse(uuid: string): Promise<ApiResponse<ApiCourseDto>>;
}
