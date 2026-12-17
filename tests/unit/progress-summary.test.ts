import { describe, expect, it } from 'vitest';
import { buildSummary } from '../../src/progress-summary';
import { outline } from './fakes';

describe('buildSummary', () => {
  it('counts done exercises, rounds the percent and finds the next one in course order', () => {
    expect(buildSummary(outline, new Set(['e2']))).toEqual({
      courseId: 'patterns',
      title: 'Design Patterns',
      completed: 1,
      total: 3,
      percent: 33,
      nextExerciseId: 'e1',
    });
    expect(buildSummary(outline, new Set(['e1', 'e2'])).percent).toBe(67);
  });

  it('a finished course has 100 percent and no next exercise', () => {
    const summary = buildSummary(outline, new Set(['e3', 'e1', 'e2']));

    expect(summary).toMatchObject({ completed: 3, percent: 100, nextExerciseId: null });
  });

  it('ids that are not in the outline do not count', () => {
    const summary = buildSummary(outline, new Set(['e1', 'old-exercise']));

    expect(summary).toMatchObject({ completed: 1, total: 3, percent: 33, nextExerciseId: 'e2' });
  });

  it('a course without exercises is 0 percent', () => {
    const empty = { courseId: 'soon', title: 'Coming soon', exercises: [] };

    expect(buildSummary(empty, new Set())).toMatchObject({ completed: 0, total: 0, percent: 0, nextExerciseId: null });
  });
});
