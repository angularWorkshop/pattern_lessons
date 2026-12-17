import { describe, expect, it, vi } from 'vitest';
import { createQuizFlow } from '../../src/quiz';
import { createQuizTelemetry } from '../../src/quiz-telemetry';
import type { QuizApi, QuizResult, QuizTelemetry } from '../../src/quiz-types';

// The quiz is tested with a stub facade: no vendor SDKs at all.
function stubTelemetry() {
  return {
    quizStarted: vi.fn((_quizId: string) => {}),
    quizSubmitted: vi.fn((_quizId: string, _result: QuizResult) => {}),
    quizFailed: vi.fn((_quizId: string, _error: unknown) => {}),
  } satisfies QuizTelemetry;
}

function api(result: QuizResult | Error) {
  return {
    submit: vi.fn(async (_quizId: string, _answers: string[]) => {
      if (result instanceof Error) throw result;
      return result;
    }),
  } satisfies QuizApi;
}

describe('createQuizFlow', () => {
  it('start reports that the quiz started', () => {
    const telemetry = stubTelemetry();

    createQuizFlow(api({ score: 0, passed: false }), telemetry).start('q-1');

    expect(telemetry.quizStarted).toHaveBeenCalledTimes(1);
    expect(telemetry.quizStarted).toHaveBeenCalledWith('q-1');
  });

  it('submit sends the answers, reports the result and returns it', async () => {
    const telemetry = stubTelemetry();
    const quizApi = api({ score: 90, passed: true });

    const result = await createQuizFlow(quizApi, telemetry).submit('q-1', ['a', 'c']);

    expect(result).toEqual({ score: 90, passed: true });
    expect(quizApi.submit).toHaveBeenCalledWith('q-1', ['a', 'c']);
    expect(telemetry.quizSubmitted).toHaveBeenCalledTimes(1);
    expect(telemetry.quizSubmitted).toHaveBeenCalledWith('q-1', { score: 90, passed: true });
    expect(telemetry.quizFailed).not.toHaveBeenCalled();
  });

  it('when the API fails, the failure is reported and the same error comes through', async () => {
    const telemetry = stubTelemetry();
    const error = new Error('Server is busy');

    await expect(createQuizFlow(api(error), telemetry).submit('q-2', ['b'])).rejects.toBe(error);
    expect(telemetry.quizFailed).toHaveBeenCalledTimes(1);
    expect(telemetry.quizFailed).toHaveBeenCalledWith('q-2', error);
    expect(telemetry.quizSubmitted).not.toHaveBeenCalled();
  });

  it('no answers is an error before any request or report', async () => {
    const telemetry = stubTelemetry();
    const quizApi = api({ score: 0, passed: false });

    await expect(createQuizFlow(quizApi, telemetry).submit('q-1', [])).rejects.toThrow('Answer at least one question');
    expect(quizApi.submit).not.toHaveBeenCalled();
    expect(telemetry.quizSubmitted).not.toHaveBeenCalled();
    expect(telemetry.quizFailed).not.toHaveBeenCalled();
  });
});

describe('the quiz with the real facade', () => {
  it('the quiz result arrives even when both vendors are broken', async () => {
    const broken = () => {
      throw new Error('Blocked by the browser');
    };
    const telemetry = createQuizTelemetry({
      analytics: { track: vi.fn(broken) },
      errors: { captureException: vi.fn(broken), addBreadcrumb: vi.fn(broken) },
    });
    const flow = createQuizFlow(api({ score: 70, passed: true }), telemetry);

    flow.start('q-3');
    await expect(flow.submit('q-3', ['a'])).resolves.toEqual({ score: 70, passed: true });
  });

  it('a whole quiz leaves the expected trail in both vendors', async () => {
    const track = vi.fn();
    const addBreadcrumb = vi.fn();
    const telemetry = createQuizTelemetry({ analytics: { track }, errors: { captureException: vi.fn(), addBreadcrumb } });
    const flow = createQuizFlow(api({ score: 40, passed: false }), telemetry);

    flow.start('q-4');
    await flow.submit('q-4', ['d']);

    expect(track.mock.calls.map((call) => call[0])).toEqual(['quiz_started', 'quiz_submitted']);
    expect(addBreadcrumb.mock.calls).toEqual([
      ['Quiz q-4 started', 'quiz'],
      ['Quiz q-4 submitted', 'quiz'],
    ]);
  });
});
