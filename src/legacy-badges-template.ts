import { DAY_MS, type Course, type StudentContext } from './course';

// The old card template. Every badge condition lives right in the markup.
// The new code must produce exactly the same HTML. Do not change this file.
export function legacyBadgesHtml(course: Course, ctx: StudentContext): string {
  const enrolled = ctx.enrolledCourseIds.includes(course.id);
  let html = '';
  let shown = 0;
  const add = (tone: string, label: string) => {
    if (shown < 3) html += `<span class="badge badge-${tone}">${label}</span>`;
    shown++;
  };
  if (enrolled) add('success', 'Enrolled');
  if (ctx.now - course.publishedAt < 30 * DAY_MS) add('accent', 'New');
  if (course.enrolledCount >= 1000 && course.rating !== null && course.rating >= 4.5 && course.ratingsCount >= 50)
    add('warning', 'Bestseller');
  if (!enrolled && course.priceCents !== null && course.discountPercent > 0) add('accent', `-${course.discountPercent}%`);
  if (!enrolled && course.priceCents !== null && ctx.isSubscriber) add('success', 'Included in subscription');
  if (!enrolled && course.priceCents === null) add('success', 'Free');
  return html;
}
