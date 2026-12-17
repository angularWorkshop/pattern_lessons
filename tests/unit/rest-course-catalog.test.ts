import type { CourseDto, FetchFn, HttpResponse } from '../../src/infrastructure/http';
import { createRestCourseCatalog } from '../../src/infrastructure/rest-course-catalog';

const dto: CourseDto = {
  course_id: 'patterns',
  course_title: 'Design Patterns',
  lessons: [
    { lesson_id: 'l1', lesson_title: 'Strategy', exercise_ids: ['e1', 'e2'] },
    { lesson_id: 'l2', lesson_title: 'Adapter', exercise_ids: ['e3'] },
  ],
};

function respond(status: number, body: unknown = null): HttpResponse {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

describe('createRestCourseCatalog', () => {
  it('requests the course by id and turns the response into a Course', async () => {
    const fetchFn = vi.fn<FetchFn>(async () => respond(200, dto));
    const catalog = createRestCourseCatalog(fetchFn, 'https://api.example.com/v1/');
    expect(await catalog.getCourse('design patterns')).toEqual({
      id: 'patterns',
      title: 'Design Patterns',
      lessons: [
        { id: 'l1', title: 'Strategy', exerciseIds: ['e1', 'e2'] },
        { id: 'l2', title: 'Adapter', exerciseIds: ['e3'] },
      ],
    });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith('https://api.example.com/v1/courses/design%20patterns');
  });

  it('returns null for 404 and throws for other failed responses', async () => {
    const missing = createRestCourseCatalog(async () => respond(404), 'https://api.example.com');
    expect(await missing.getCourse('nope')).toBeNull();
    const broken = createRestCourseCatalog(async () => respond(500), 'https://api.example.com');
    await expect(broken.getCourse('patterns')).rejects.toThrow('Course API responded with 500');
  });
});
