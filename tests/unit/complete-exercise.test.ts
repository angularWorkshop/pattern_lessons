import { createCompleteExercise } from '../../src/application/complete-exercise';
import type { RuntimePorts } from '../../src/application/ports';
import { createStartLesson } from '../../src/application/start-lesson';
import type { CourseProgress } from '../../src/domain/course';
import { fixedClock } from '../../src/testing/fixed-clock';
import { createInMemoryCatalog } from '../../src/testing/in-memory-catalog';
import { createInMemoryProgressStore } from '../../src/testing/in-memory-progress-store';
import { sampleCourse } from '../../src/testing/sample-course';

const started: CourseProgress = {
  userId: 'u1',
  courseId: 'patterns',
  startedLessons: { l1: '2027-01-01T08:00:00.000Z' },
  completedExercises: [],
};

function setup(initial: CourseProgress[] = [started]) {
  const progress = createInMemoryProgressStore(initial);
  const save = vi.spyOn(progress, 'save');
  const ports: RuntimePorts = {
    catalog: createInMemoryCatalog([sampleCourse]),
    progress,
    clock: fixedClock('2027-01-07T09:30:00.000Z'),
  };
  return { ports, progress, save };
}

const input = { userId: 'u1', courseId: 'patterns', exerciseId: 'e1' };

describe('createCompleteExercise', () => {
  it('adds the exercise to the progress and saves it once', async () => {
    const { ports, progress, save } = setup();
    const result = await createCompleteExercise(ports)(input);
    expect(result.completedExercises).toEqual(['e1']);
    expect(result.startedLessons).toEqual({ l1: '2027-01-01T08:00:00.000Z' });
    expect(save).toHaveBeenCalledTimes(1);
    expect((await progress.load('u1', 'patterns'))?.completedExercises).toEqual(['e1']);
  });

  it('does not save again when the exercise is already completed', async () => {
    const { ports, save } = setup();
    const completeExercise = createCompleteExercise(ports);
    await completeExercise(input);
    const again = await completeExercise(input);
    expect(again.completedExercises).toEqual(['e1']);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('rejects an exercise of a lesson that is not started', async () => {
    const { ports, save } = setup([]);
    await expect(createCompleteExercise(ports)(input)).rejects.toThrow('Lesson is not started: l1');
    expect(save).not.toHaveBeenCalled();
  });

  it('rejects an unknown course or exercise', async () => {
    const { ports, save } = setup();
    const completeExercise = createCompleteExercise(ports);
    await expect(completeExercise({ ...input, courseId: 'nope' })).rejects.toThrow('Course not found: nope');
    await expect(completeExercise({ ...input, exerciseId: 'e9' })).rejects.toThrow('Exercise not found: e9');
    expect(save).not.toHaveBeenCalled();
  });

  it('unlocks the next lesson once every exercise of the previous one is completed', async () => {
    const { ports } = setup();
    const completeExercise = createCompleteExercise(ports);
    const startLesson = createStartLesson(ports);
    await completeExercise(input);
    await expect(startLesson({ userId: 'u1', courseId: 'patterns', lessonId: 'l2' })).rejects.toThrow(
      'Lesson is locked: l2',
    );
    await completeExercise({ ...input, exerciseId: 'e2' });
    const result = await startLesson({ userId: 'u1', courseId: 'patterns', lessonId: 'l2' });
    expect(Object.keys(result.startedLessons)).toEqual(['l1', 'l2']);
  });
});
