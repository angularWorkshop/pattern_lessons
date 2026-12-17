export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type Currency = 'USD' | 'EUR';

export interface Lesson {
  id: string;
  durationMinutes: number;
}

// The course as the API and the domain know it. Nothing here is ready for the screen.
export interface Course {
  id: string;
  title: string;
  level: CourseLevel;
  // null means the course is free
  priceCents: number | null;
  currency: Currency;
  lessons: Lesson[];
  tags: string[];
}

export interface StudentProgress {
  completedLessonIds: string[];
}

export type CardAction = 'Start' | 'Continue' | 'Review';

// Everything the course card shows, already as text and numbers for the screen.
export interface CourseCardViewModel {
  id: string;
  title: string;
  levelLabel: string;
  price: string;
  duration: string;
  lessonCount: string;
  tags: string[];
  progress: { percent: number; label: string } | null;
  action: CardAction;
}
