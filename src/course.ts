export interface Course {
  id: string;
  title: string;
  publishedAt: number;
  // null means the course is free
  priceCents: number | null;
  discountPercent: number;
  enrolledCount: number;
  rating: number | null;
  ratingsCount: number;
}

export interface StudentContext {
  now: number;
  enrolledCourseIds: string[];
  isSubscriber: boolean;
}

export type BadgeTone = 'accent' | 'success' | 'warning';

export interface Badge {
  id: string;
  label: string;
  tone: BadgeTone;
}

export const DAY_MS = 24 * 60 * 60 * 1000;
