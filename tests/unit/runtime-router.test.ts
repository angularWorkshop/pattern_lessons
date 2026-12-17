import { migrationPlan } from '../../src/migration/plan';
import { createRuntime } from '../../src/migration/runtime-router';
import { stubRuntime } from './stub-runtime';

const outlineInput = { userId: 'u1', courseId: 'patterns' };
const lessonInput = { userId: 'u1', courseId: 'patterns', lessonId: 'l1' };

describe('createRuntime', () => {
  it('sends a moved scenario to the new runtime with the same input and returns its result', async () => {
    const legacy = stubRuntime('legacy');
    const next = stubRuntime('next');
    const runtime = createRuntime({
      legacy: legacy.runtime,
      next: next.runtime,
      plan: [{ scenario: 'getCourseOutline', status: 'moved' }],
    });
    expect((await runtime.getCourseOutline(outlineInput)).title).toBe('next');
    expect(next.getCourseOutline).toHaveBeenCalledWith(outlineInput);
    expect(legacy.getCourseOutline).not.toHaveBeenCalled();
  });

  it('sends planned scenarios and scenarios missing from the plan to the old runtime', async () => {
    const legacy = stubRuntime('legacy');
    const next = stubRuntime('next');
    const runtime = createRuntime({
      legacy: legacy.runtime,
      next: next.runtime,
      plan: [{ scenario: 'startLesson', status: 'planned' }],
    });
    expect((await runtime.startLesson(lessonInput)).completedExercises).toEqual(['legacy']);
    await runtime.completeExercise({ userId: 'u1', courseId: 'patterns', exerciseId: 'e1' });
    expect(legacy.startLesson).toHaveBeenCalledWith(lessonInput);
    expect(legacy.completeExercise).toHaveBeenCalledTimes(1);
    expect(next.startLesson).not.toHaveBeenCalled();
    expect(next.completeExercise).not.toHaveBeenCalled();
  });

  it('rejects a plan that lists a scenario twice', () => {
    expect(() =>
      createRuntime({
        legacy: stubRuntime('legacy').runtime,
        next: stubRuntime('next').runtime,
        plan: [
          { scenario: 'startLesson', status: 'moved' },
          { scenario: 'startLesson', status: 'planned' },
        ],
      }),
    ).toThrow('Scenario listed twice in the plan: startLesson');
  });

  it('rejects a plan with a scenario the runtime does not have', () => {
    expect(() =>
      createRuntime({
        legacy: stubRuntime('legacy').runtime,
        next: stubRuntime('next').runtime,
        plan: [{ scenario: 'finishCourse', status: 'moved' }],
      }),
    ).toThrow('Unknown scenario in the plan: finishCourse');
  });
});

describe('migrationPlan', () => {
  it('lists every scenario once and moves only the course outline for now', () => {
    expect(migrationPlan).toEqual([
      { scenario: 'getCourseOutline', status: 'moved' },
      { scenario: 'startLesson', status: 'planned' },
      { scenario: 'completeExercise', status: 'planned' },
    ]);
  });
});
