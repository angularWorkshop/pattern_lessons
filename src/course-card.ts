export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface CourseCardModel {
  id: string;
  title: string;
  priceRub: number; // rubles, 0 for a free course
  isFree: boolean;
  lessonsCount: number;
  startsAt: Date | null; // null when the course is open now
  level: CourseLevel;
  coverUrl: string;
}

// What the catalog reads courses from.
export interface CourseSource {
  list(): Promise<CourseCardModel[]>;
  find(id: string): Promise<CourseCardModel | null>;
}

// The cover for a course without its own picture.
export const DEFAULT_COVER = '/assets/covers/default.png';
