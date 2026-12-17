import type { Course } from './course';
import { CourseRepositoryError, type CourseRepository } from './course-repository';

export interface CourseCard {
  id: string;
  title: string;
  lessons: string;
  price: string;
}

export type CatalogView = { status: 'ready'; cards: CourseCard[] } | { status: 'error'; message: string };

export type CoursePageView = { status: 'ready'; card: CourseCard } | { status: 'not-found' } | { status: 'error'; message: string };

function toCard(course: Course): CourseCard {
  return {
    id: course.id,
    title: course.title,
    lessons: `${course.lessonCount} lessons`,
    price: course.price === null ? 'Free' : course.price.toFixed(2),
  };
}

function errorView(error: unknown): { status: 'error'; message: string } {
  if (error instanceof CourseRepositoryError) return { status: 'error', message: error.message };
  throw error;
}

export async function loadCatalog(repository: CourseRepository): Promise<CatalogView> {
  try {
    const courses = await repository.list();
    const cards = [...courses].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).map(toCard);
    return { status: 'ready', cards };
  } catch (error) {
    return errorView(error);
  }
}

export async function openCourse(repository: CourseRepository, id: string): Promise<CoursePageView> {
  try {
    const course = await repository.getById(id);
    return course ? { status: 'ready', card: toCard(course) } : { status: 'not-found' };
  } catch (error) {
    return errorView(error);
  }
}
