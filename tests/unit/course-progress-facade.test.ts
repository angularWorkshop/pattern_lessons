import { describe, expect, it } from 'vitest';
import { CourseProgressFacade } from '../../src/course-progress-facade';
import { onExerciseSolved, openCourse } from '../../src/lesson-page';
import type { CourseProgress } from '../../src/subsystems';
import { fakeDeps } from './fakes';

describe('CourseProgressFacade', () => {
  it('load asks the catalog and the store once and returns the summary', async () => {
    const { deps, catalog, store } = fakeDeps({ anna: ['e1'] });
    const facade = new CourseProgressFacade(deps, 'anna');

    const summary = await facade.load('patterns');

    expect(summary).toMatchObject({ courseId: 'patterns', completed: 1, total: 3, percent: 33, nextExerciseId: 'e2' });
    expect(facade.getSummary()).toEqual(summary);
    expect(catalog.getOutline).toHaveBeenCalledTimes(1);
    expect(catalog.getOutline).toHaveBeenCalledWith('patterns');
    expect(store.loadCompleted).toHaveBeenCalledTimes(1);
    expect(store.loadCompleted).toHaveBeenCalledWith('anna', 'patterns');
  });

  it('before load the facade says the course is not loaded', async () => {
    const { deps, log } = fakeDeps();
    const facade = new CourseProgressFacade(deps, 'anna');

    expect(() => facade.getSummary()).toThrow('Course is not loaded');
    await expect(facade.completeExercise('e1')).rejects.toThrow('Course is not loaded');
    expect(log).toEqual([]);
  });

  it('completeExercise saves first, then reports progress, and returns the new summary with badges', async () => {
    const { deps, log } = fakeDeps({ anna: ['e1'] }, ['halfway']);
    const facade = new CourseProgressFacade(deps, 'anna');
    await facade.load('patterns');
    log.length = 0;

    const result = await facade.completeExercise('e3');

    expect(log).toEqual(['store.markCompleted anna patterns e3', 'achievements.onProgress anna patterns 67']);
    expect(result.summary).toMatchObject({ completed: 2, percent: 67, nextExerciseId: 'e2' });
    expect(result.badges).toEqual(['halfway']);
    expect(facade.getSummary().completed).toBe(2);
  });

  it('completing a done exercise again calls nothing and earns nothing', async () => {
    const { deps, log } = fakeDeps({ anna: ['e1'] }, ['halfway']);
    const facade = new CourseProgressFacade(deps, 'anna');
    await facade.load('patterns');
    log.length = 0;

    const result = await facade.completeExercise('e1');

    expect(log).toEqual([]);
    expect(result).toEqual({ summary: facade.getSummary(), badges: [] });
    expect(result.summary.completed).toBe(1);
  });

  it('an exercise that is not in the course is an error and nothing is saved', async () => {
    const { deps, log } = fakeDeps();
    const facade = new CourseProgressFacade(deps, 'anna');
    await facade.load('patterns');
    log.length = 0;

    await expect(facade.completeExercise('e9')).rejects.toThrow('Unknown exercise: e9');
    expect(log).toEqual([]);
  });

  it('when saving fails the error comes through, progress stays and achievements are not asked', async () => {
    const { deps, store, achievements } = fakeDeps();
    store.markCompleted.mockRejectedValueOnce(new Error('Storage is offline'));
    const facade = new CourseProgressFacade(deps, 'anna');
    await facade.load('patterns');

    await expect(facade.completeExercise('e1')).rejects.toThrow('Storage is offline');
    expect(facade.getSummary().completed).toBe(0);
    expect(achievements.onProgress).not.toHaveBeenCalled();
  });

  it('when achievements fail the exercise still counts and there are no badges', async () => {
    const { deps, achievements, saved } = fakeDeps();
    achievements.onProgress.mockRejectedValueOnce(new Error('Achievements are down'));
    const facade = new CourseProgressFacade(deps, 'anna');
    await facade.load('patterns');

    const result = await facade.completeExercise('e1');

    expect(result.badges).toEqual([]);
    expect(result.summary.completed).toBe(1);
    expect(saved['anna']).toEqual(['e1']);
  });

  it('two facades for two users keep separate progress', async () => {
    const { deps } = fakeDeps({ anna: ['e1', 'e2'] });
    const anna = new CourseProgressFacade(deps, 'anna');
    const boris = new CourseProgressFacade(deps, 'boris');
    await anna.load('patterns');
    await boris.load('patterns');

    await boris.completeExercise('e3');

    expect(anna.getSummary().completed).toBe(2);
    expect(boris.getSummary()).toMatchObject({ completed: 1, nextExerciseId: 'e1' });
  });
});

describe('the lesson page works only through the facade', () => {
  it('openCourse and onExerciseSolved print what the page shows', async () => {
    const { deps } = fakeDeps({ anna: ['e1'] }, ['halfway']);
    const progress: CourseProgress = new CourseProgressFacade(deps, 'anna');

    expect(await openCourse(progress, 'patterns')).toBe('Design Patterns: 1/3 (33%), next: e2');
    expect(await onExerciseSolved(progress, 'e2')).toBe('67% done, new badges: halfway');
  });
});
