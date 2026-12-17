import type { CourseCard } from './course-card.js';
import type { CourseDto } from './course-dto.js';

// TODO: the one place where a backend DTO becomes a card for the interface.
// Pick the kind of card (free, paid, soon) and normalize the fields.
export function createCourseCard(dto: CourseDto): CourseCard {
  throw new Error('Not implemented: createCourseCard');
}

// TODO: cards for a whole list; a DTO that cannot become a card is skipped and counted.
export function createCourseCards(dtos: CourseDto[]): { cards: CourseCard[]; skipped: number } {
  throw new Error('Not implemented: createCourseCards');
}
