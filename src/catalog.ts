import type { Course, CourseDto } from './course';
import type { CourseRepository } from './course-repository';
import type { FetchFn } from './http';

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

// The old page code: the catalog knows the URL, the HTTP status and the server format.
export async function loadCatalogOverHttp(fetchFn: FetchFn, baseUrl: string): Promise<CatalogView> {
  try {
    const response = await fetchFn(`${baseUrl}/courses`);
    if (response.status !== 200) return { status: 'error', message: `Course API responded with ${response.status}` };
    const body = (await response.json()) as CourseDto[];
    const courses: Course[] = body.map((dto) => ({
      id: dto.id,
      title: dto.title,
      lessonCount: dto.lessons_count,
      price: dto.price_cents === null ? null : dto.price_cents / 100,
      updatedAt: new Date(dto.updated_at),
    }));
    courses.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    return { status: 'ready', cards: courses.map(toCard) };
  } catch {
    return { status: 'error', message: 'Course API is unreachable' };
  }
}

// TODO: the same catalog on top of the CourseRepository port: no URLs, statuses or DTOs here.
// Show CourseRepositoryError on the screen; any other error is a bug and must not be hidden.
export async function loadCatalog(repository: CourseRepository): Promise<CatalogView> {
  throw new Error(`Not implemented: loadCatalog (${typeof repository})`);
}

export async function openCourse(repository: CourseRepository, id: string): Promise<CoursePageView> {
  throw new Error(`Not implemented: openCourse (${id})`);
}
