import type { CourseCardViewModel } from './course';

// The "template" of the card: it only places ready values, no conditions on the domain.
export function renderCourseCard(card: CourseCardViewModel): string {
  const progress = card.progress ? ` | ${card.progress.label} (${card.progress.percent}%)` : '';
  return (
    `[${card.levelLabel}] ${card.title} | ${card.lessonCount}, ${card.duration} | ${card.price}` +
    `${progress} | ${card.tags.join(' ')} | <${card.action}>`
  );
}
