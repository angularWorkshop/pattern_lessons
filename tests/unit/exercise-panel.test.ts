import { describe, expect, it, vi } from 'vitest';
import type { CompleteExercise, CompletionResult } from '../../src/application/ports';
import { createExercisePanel } from '../../src/ui/exercise-panel';

const input = { studentId: 's1', courseId: 'patterns', exerciseId: 'e2', score: 90 };

function panelReturning(result: CompletionResult) {
  const completeExercise: CompleteExercise = vi.fn(async () => result);
  return { completeExercise, panel: createExercisePanel(completeExercise) };
}

describe('createExercisePanel (ui)', () => {
  it('passes the input to the use case once and decides nothing itself', async () => {
    const { panel, completeExercise } = panelReturning({ status: 'exercise-completed', completed: 2, total: 3 });
    await panel.submit(input);
    expect(completeExercise).toHaveBeenCalledTimes(1);
    expect(completeExercise).toHaveBeenCalledWith(input);
  });

  it('shows a message for every result of the use case', async () => {
    expect(await panelReturning({ status: 'failed', score: 40, passingScore: 70 }).panel.submit(input)).toBe(
      'Score 40 of 70 needed',
    );
    expect(await panelReturning({ status: 'already-completed' }).panel.submit(input)).toBe('Already done');
    expect(await panelReturning({ status: 'exercise-completed', completed: 3, total: 10 }).panel.submit(input)).toBe(
      'Exercise done: 3 of 10',
    );
    expect(await panelReturning({ status: 'course-completed', certificateId: 'cert-7' }).panel.submit(input)).toBe(
      'Course completed! Certificate cert-7',
    );
  });

  it('shows what the use case says even when the score looks high', async () => {
    const { panel } = panelReturning({ status: 'failed', score: 95, passingScore: 100 });
    expect(await panel.submit({ ...input, score: 95 })).toBe('Score 95 of 100 needed');
  });

  it('shows an error message when the use case fails', async () => {
    const panel = createExercisePanel(async () => {
      throw new Error('Progress API responded with 503');
    });
    expect(await panel.submit(input)).toBe('Could not save progress');
  });
});
