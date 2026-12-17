import { createApp } from '../../src/composition-root';
import type { CourseDto, FetchFn } from '../../src/infrastructure/http';
import { fixedClock } from '../../src/testing/fixed-clock';
import { createInMemoryProgressStore } from '../../src/testing/in-memory-progress-store';
import { stubRuntime } from './stub-runtime';

const dto: CourseDto = {
  course_id: 'patterns',
  course_title: 'Design Patterns',
  lessons: [
    { lesson_id: 'l1', lesson_title: 'Strategy', exercise_ids: ['e1', 'e2'] },
    { lesson_id: 'l2', lesson_title: 'Adapter', exercise_ids: ['e3'] },
  ],
};

function setup() {
  const fetchFn = vi.fn<FetchFn>(async () => ({ ok: true, status: 200, json: async () => dto }));
  const legacy = stubRuntime('legacy');
  const progress = createInMemoryProgressStore([
    {
      userId: 'u1',
      courseId: 'patterns',
      startedLessons: { l1: '2027-01-01T08:00:00.000Z' },
      completedExercises: ['e1'],
    },
  ]);
  const app = createApp({
    fetchFn,
    apiUrl: 'https://api.example.com',
    progress,
    clock: fixedClock('2027-01-07T09:30:00.000Z'),
    legacy: legacy.runtime,
  });
  return { app, fetchFn, legacy };
}

describe('the course outline slice', () => {
  it('goes from the REST API through the new use case to the view model', async () => {
    const { app, fetchFn, legacy } = setup();
    expect(await app.showOutline('u1', 'patterns')).toEqual({
      heading: 'Design Patterns: 33%',
      items: [
        { id: 'l1', label: '1. Strategy', badge: '1/2', state: 'current' },
        { id: 'l2', label: '2. Adapter', badge: '0/1', state: 'todo' },
      ],
    });
    expect(fetchFn).toHaveBeenCalledWith('https://api.example.com/courses/patterns');
    expect(legacy.getCourseOutline).not.toHaveBeenCalled();
  });

  it('keeps scenarios that are not moved yet on the old runtime', async () => {
    const { app, fetchFn, legacy } = setup();
    await app.runtime.startLesson({ userId: 'u1', courseId: 'patterns', lessonId: 'l2' });
    await app.runtime.completeExercise({ userId: 'u1', courseId: 'patterns', exerciseId: 'e2' });
    expect(legacy.startLesson).toHaveBeenCalledTimes(1);
    expect(legacy.completeExercise).toHaveBeenCalledTimes(1);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
