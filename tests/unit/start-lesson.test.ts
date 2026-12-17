import type { ProgressStore, RuntimePorts } from '../../src/application/ports';
import { createStartLesson } from '../../src/application/start-lesson';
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
  return { ports, progress, save };
}

const input = { userId: 'u1', courseId: 'patterns', lessonId: 'l1' };

describe('createStartLesson', () => {
  it('starts the first lesson with the time from the clock and saves the progress once', async () => {
    const { ports, progress, save } = setup();
    const result = await createStartLesson(ports)(input);
    const expected = {
      userId: 'u1',
      courseId: 'patterns',
      startedLessons: { l1: '2027-01-07T09:30:00.000Z' },
      completedExercises: [],
    };
    expect(result).toEqual(expected);
    expect(save).toHaveBeenCalledTimes(1);
    expect(await progress.load('u1', 'patterns')).toEqual(expected);
  });

  it('returns the stored progress without saving when the lesson is already started', async () => {
    const stored: CourseProgress = {
      userId: 'u1',
      courseId: 'patterns',
      startedLessons: { l1: '2027-01-01T08:00:00.000Z' },
      completedExercises: ['e1'],
    };
    const { ports, save } = setup([stored]);
    expect(await createStartLesson(ports)(input)).toEqual(stored);
    expect(save).not.toHaveBeenCalled();
  });

  it('rejects an unknown course or lesson and saves nothing', async () => {
    const { ports, save } = setup();
    const startLesson = createStartLesson(ports);
    await expect(startLesson({ ...input, courseId: 'nope' })).rejects.toThrow('Course not found: nope');
    await expect(startLesson({ ...input, lessonId: 'l9' })).rejects.toThrow('Lesson not found: l9');
    expect(save).not.toHaveBeenCalled();
  });

  it('rejects a lesson whose previous lesson is not completed', async () => {
    const { ports, save } = setup([
      { userId: 'u1', courseId: 'patterns', startedLessons: { l1: '2027-01-01T08:00:00.000Z' }, completedExercises: ['e1'] },
    ]);
    await expect(createStartLesson(ports)({ ...input, lessonId: 'l2' })).rejects.toThrow('Lesson is locked: l2');
    expect(save).not.toHaveBeenCalled();
  });

  it('does not change the progress object the store returned', async () => {
    const loaded: CourseProgress = Object.freeze({
      userId: 'u1',
      courseId: 'patterns',
      startedLessons: Object.freeze({ l1: '2027-01-01T08:00:00.000Z' }),
      completedExercises: Object.freeze(['e1', 'e2']),
    });
    const saved: CourseProgress[] = [];
    const store: ProgressStore = {
      load: async () => loaded,
      save: async (progress: CourseProgress) => {
        saved.push(progress);
      },
    };
    const { ports } = setup();
    const result = await createStartLesson({ ...ports, progress: store })({ ...input, lessonId: 'l2' });
    expect(result.startedLessons).toEqual({ l1: '2027-01-01T08:00:00.000Z', l2: '2027-01-07T09:30:00.000Z' });
    expect(saved).toEqual([result]);
    expect(loaded.startedLessons).toEqual({ l1: '2027-01-01T08:00:00.000Z' });
  });
});
