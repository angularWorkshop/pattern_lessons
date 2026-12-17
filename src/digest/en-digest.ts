import type { CourseLine, DigestInput } from '../digest';

const MAX_TITLE = 30;

function title(course: CourseLine): string {
  return course.title.length > MAX_TITLE ? `${course.title.slice(0, MAX_TITLE - 1)}…` : course.title;
}

function progress(course: CourseLine): string {
  if (course.total === 0) return '—';
  const percent = Math.round((course.done / course.total) * 100);
  return percent === 100 ? '✓ completed' : `${percent}%`;
}

function lastSeen(course: CourseLine): string {
  return course.lastActivity === null ? 'not started' : course.lastActivity.slice(0, 10);
}

function streak(days: number): string | null {
  if (days <= 0) return null;
  return `Streak: ${days} ${days === 1 ? 'day' : 'days'}`;
}

export function formatEnglishDigest(input: DigestInput): string {
  const courses =
    input.courses.length === 0
      ? ['No courses yet.']
      : input.courses.map((course) => `• ${title(course)}: ${progress(course)} (${lastSeen(course)})`);
  return [
    `Hi, ${input.learnerName}!`,
    ...courses,
    streak(input.streakDays),
    input.plan === 'free' ? 'Go Pro to unlock every course.' : null,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}
