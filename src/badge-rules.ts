import { DAY_MS, type BadgeTone, type Course, type StudentContext } from './course';

export interface BadgeRule {
  id: string;
  tone: BadgeTone;
  label(course: Course): string;
  applies(course: Course, ctx: StudentContext): boolean;
}

const isEnrolled = (course: Course, ctx: StudentContext) => ctx.enrolledCourseIds.includes(course.id);
const isPaid = (course: Course) => course.priceCents !== null;

export const badgeRules: BadgeRule[] = [
  {
    id: 'enrolled',
    tone: 'success',
    label: () => 'Enrolled',
    applies: isEnrolled,
  },
  {
    id: 'new',
    tone: 'accent',
    label: () => 'New',
    applies: (course, ctx) => ctx.now - course.publishedAt < 30 * DAY_MS,
  },
  {
    id: 'bestseller',
    tone: 'warning',
    label: () => 'Bestseller',
    applies: (course) =>
      course.enrolledCount >= 1000 && course.rating !== null && course.rating >= 4.5 && course.ratingsCount >= 50,
  },
  {
    id: 'sale',
    tone: 'accent',
    label: (course) => `-${course.discountPercent}%`,
    applies: (course, ctx) => !isEnrolled(course, ctx) && isPaid(course) && course.discountPercent > 0,
  },
  {
    id: 'included',
    tone: 'success',
    label: () => 'Included in subscription',
    applies: (course, ctx) => !isEnrolled(course, ctx) && isPaid(course) && ctx.isSubscriber,
  },
  {
    id: 'free',
    tone: 'success',
    label: () => 'Free',
    applies: (course, ctx) => !isEnrolled(course, ctx) && !isPaid(course),
  },
];
