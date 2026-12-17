import type { Course, CourseDto } from './course';
import { CourseRepositoryError, type CourseRepository } from './course-repository';
import type { FetchFn, HttpResponse } from './http';

function toCourse(dto: CourseDto): Course {
  return {
    id: dto.id,
    title: dto.title,
    lessonCount: dto.lessons_count,
    price: dto.price_cents === null ? null : dto.price_cents / 100,
    updatedAt: new Date(dto.updated_at),
  };
}

export function createRestCourseRepository(fetchFn: FetchFn, baseUrl: string): CourseRepository {
  const root = baseUrl.replace(/\/+$/, '');

  async function get(path: string): Promise<HttpResponse> {
    try {
      return await fetchFn(`${root}${path}`);
    } catch (error) {
      throw new CourseRepositoryError('Course API is unreachable', { cause: error });
    }
  }

  function fail(response: HttpResponse): never {
    throw new CourseRepositoryError(`Course API responded with ${response.status}`);
  }

  return {
    async list() {
      const response = await get('/courses');
      if (response.status !== 200) fail(response);
      const body = (await response.json()) as CourseDto[];
      return body.map(toCourse);
    },
    async getById(id) {
      const response = await get(`/courses/${encodeURIComponent(id)}`);
      if (response.status === 404) return null;
      if (response.status !== 200) fail(response);
      return toCourse((await response.json()) as CourseDto);
    },
  };
}
