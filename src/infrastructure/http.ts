export interface HttpResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type FetchFn = (url: string) => Promise<HttpResponse>;

export interface LessonDto {
  lesson_id: string;
  lesson_title: string;
  exercise_ids: string[];
}

export interface CourseDto {
  course_id: string;
  course_title: string;
  lessons: LessonDto[];
}
