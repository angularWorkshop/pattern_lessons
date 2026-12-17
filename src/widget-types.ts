export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface CourseCard {
  id: string;
  title: string;
  lessons: number;
  durationMinutes: number;
  price: { amount: number; currency: string } | null;
  level: Level;
}

export interface CourseDtoV1 {
  course_id: number;
  name: string;
  lesson_count: string;
  duration: string;
  price_cents: number | null;
  currency?: string;
  difficulty: number;
}

export interface CourseDtoV2 {
  id: string;
  attributes: {
    title: string;
    lessons: Array<{ id: string }>;
    durationSeconds: number;
    price: { value: string; currency: string } | null;
    level: string;
  };
}

export type HttpGet = (url: string) => Promise<unknown>;

export type ApiVersion = 'v1' | 'v2';

export interface SourceConfig {
  api: string;
  baseUrl: string;
}

export interface CourseSource {
  load(courseId: string): Promise<CourseCard>;
}

export type Layout = 'compact' | 'full';

export type Renderer = (card: CourseCard) => string[];
