// What the interface works with. No nulls, no strings instead of numbers.
interface CardBase {
  id: string;
  title: string;
  tags: string[];
}

export interface FreeCourseCard extends CardBase {
  kind: 'free';
  lessonCount: number;
}

export interface PaidCourseCard extends CardBase {
  kind: 'paid';
  lessonCount: number;
  price: number;
  priceLabel: string;
}

export interface SoonCourseCard extends CardBase {
  kind: 'soon';
  startsAt: Date | null;
}

export type CourseCard = FreeCourseCard | PaidCourseCard | SoonCourseCard;
