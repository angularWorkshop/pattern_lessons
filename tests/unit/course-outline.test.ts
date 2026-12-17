import { createGetCourseOutline } from '../../src/application/course-outline';
import { createCourseRuntime } from '../../src/application/course-runtime';
import type { RuntimePorts } from '../../src/application/ports';
import type { CourseProgress } from '../../src/domain/course';
import { fixedClock } from '../../src/testing/fixed-clock';
import { createInMemoryCatalog } from '../../src/testing/in-memory-catalog';
import { createInMemoryProgressStore } from '../../src/testing/in-memory-progress-store';
import { sampleCourse } from '../../src/testing/sample-course';

function setup(initial: CourseProgress[] = []) {
  const progress = createInMemoryProgressStore(initial);
  const save = vi.spyOn(progress, 'save');
  const ports: RuntimePorts = {
    catalog: createInMemoryCatalog([sampleCourse]),
    progress,
    clock: fixedClock('2027-01-07T09:30:00.000Z'),
  };
  return { ports, save };
}

describe('createGetCourseOutline', () => {
  it('shows every lesson with its status, counts and the course percent', async () => {
    const { ports, save } = setup([
      {
        userId: 'u1',
        courseId: 'patterns',
        startedLessons: { l1: '2027-01-01T08:00:00.000Z', l2: '2027-01-02T08:00:00.000Z' },
        completedExercises: ['e1', 'e2'],
      },
    ]);
    expect(await createGetCourseOutline(ports)({ userId: 'u1', courseId: 'patterns' })).toEqual({
      courseId: 'patterns',
      title: 'Design Patterns',
      lessons: [
        { id: 'l1', title: 'Strategy', status: 'completed', done: 2, total: 2 },
        { id: 'l2', title: 'Adapter', status: 'in-progress', done: 0, total: 1 },
        { id: 'l3', title: 'Command', status: 'not-started', done: 0, total: 2 },
      ],
      percent: 40,
    });
    expect(save).not.toHaveBeenCalled();
  });

  it('shows a course without progress as not started at 0 percent', async () => {
    const { ports, save } = setup();
    const outline = await createGetCourseOutline(ports)({ userId: 'u2', courseId: 'patterns' });
    expect(outline.lessons.map((lesson) => lesson.status)).toEqual(['not-started', 'not-started', 'not-started']);
    expect(outline.percent).toBe(0);
    expect(save).not.toHaveBeenCalled();
    await expect(createGetCourseOutline(ports)({ userId: 'u2', courseId: 'nope' })).rejects.toThrow(
      'Course not found: nope',
    );
  });
});

describe('createCourseRuntime', () => {
  it('runs a whole scenario through the ports, and two runtimes do not share progress', async () => {
    const first = createCourseRuntime(setup().ports);
    const second = createCourseRuntime(setup().ports);
    await first.startLesson({ userId: 'u1', courseId: 'patterns', lessonId: 'l1' });
    await first.completeExercise({ userId: 'u1', courseId: 'patterns', exerciseId: 'e1' });
    expect((await first.getCourseOutline({ userId: 'u1', courseId: 'patterns' })).percent).toBe(20);
    expect((await second.getCourseOutline({ userId: 'u1', courseId: 'patterns' })).percent).toBe(0);
  });
});
