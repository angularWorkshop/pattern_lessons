import { describe, expect, it, vi } from 'vitest';
import { createQuizTelemetry } from '../../src/quiz-telemetry';
import type { AnalyticsProps, ErrorContext } from '../../src/vendors';

function vendors() {
  const analytics = { track: vi.fn((_name: string, _props: AnalyticsProps) => {}) };
  const errors = {
    captureException: vi.fn((_error: unknown, _context: ErrorContext) => {}),
    addBreadcrumb: vi.fn((_message: string, _category: string) => {}),
  };
  return { analytics, errors };
}

describe('createQuizTelemetry', () => {
  it('quizStarted sends an event and leaves a breadcrumb', () => {
    const v = vendors();

    createQuizTelemetry(v).quizStarted('q-1');

    expect(v.analytics.track).toHaveBeenCalledTimes(1);
    expect(v.analytics.track).toHaveBeenCalledWith('quiz_started', { quiz_id: 'q-1', platform: 'web' });
    expect(v.errors.addBreadcrumb).toHaveBeenCalledWith('Quiz q-1 started', 'quiz');
    expect(v.errors.captureException).not.toHaveBeenCalled();
  });

  it('quizSubmitted sends the score and leaves a breadcrumb', () => {
    const v = vendors();

    createQuizTelemetry(v).quizSubmitted('q-1', { score: 80, passed: true });

    expect(v.analytics.track).toHaveBeenCalledWith('quiz_submitted', {
      quiz_id: 'q-1',
      score: 80,
      passed: true,
      platform: 'web',
    });
    expect(v.errors.addBreadcrumb).toHaveBeenCalledWith('Quiz q-1 submitted', 'quiz');
  });

  it('quizFailed reports the error with quiz tags and sends a failure event', () => {
    const v = vendors();
    const error = new Error('Server is busy');

    createQuizTelemetry(v).quizFailed('q-2', error);

    expect(v.errors.captureException).toHaveBeenCalledTimes(1);
    expect(v.errors.captureException).toHaveBeenCalledWith(error, {
      level: 'error',
      tags: { feature: 'quiz', quiz_id: 'q-2' },
    });
    expect(v.analytics.track).toHaveBeenCalledWith('quiz_failed', { quiz_id: 'q-2', platform: 'web' });
  });

  it('a broken analytics client does not break telemetry, the breadcrumb is still left', () => {
    const v = vendors();
    v.analytics.track.mockImplementation(() => {
      throw new Error('Analytics is blocked');
    });
    const telemetry = createQuizTelemetry(v);

    expect(() => telemetry.quizSubmitted('q-1', { score: 10, passed: false })).not.toThrow();
    expect(v.errors.addBreadcrumb).toHaveBeenCalledWith('Quiz q-1 submitted', 'quiz');
  });

  it('a broken error tracker does not break telemetry, the event is still sent', () => {
    const v = vendors();
    v.errors.captureException.mockImplementation(() => {
      throw new Error('Tracker is down');
    });
    v.errors.addBreadcrumb.mockImplementation(() => {
      throw new Error('Tracker is down');
    });
    const telemetry = createQuizTelemetry(v);

    expect(() => telemetry.quizFailed('q-2', new Error('x'))).not.toThrow();
    expect(() => telemetry.quizStarted('q-2')).not.toThrow();
    expect(v.analytics.track).toHaveBeenCalledWith('quiz_failed', { quiz_id: 'q-2', platform: 'web' });
    expect(v.analytics.track).toHaveBeenCalledWith('quiz_started', { quiz_id: 'q-2', platform: 'web' });
  });
});
