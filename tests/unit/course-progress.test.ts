import { patternsCourse } from '../../src/course.js';
import { createCourseProgress } from '../../src/course-progress.js';
import { TypedEmitter } from '../../src/emitter.js';
import type { ProgressEvents } from '../../src/events.js';

const publisher = () => ({ emit: vi.fn() });

describe('createCourseProgress', () => {
  it('completing an exercise publishes exercise-completed with its topic', () => {
    const events = publisher();
    const progress = createCourseProgress(patternsCourse, events);

    progress.complete('e43');

    expect(events.emit).toHaveBeenCalledTimes(1);
    expect(events.emit).toHaveBeenCalledWith('exercise-completed', { exerciseId: 'e43', topicId: 't22' });
  });

  it('the last exercise of a topic also publishes topic-completed, after exercise-completed', () => {
    const events = publisher();
    const progress = createCourseProgress(patternsCourse, events);
    progress.complete('e43');
    events.emit.mockClear();

    progress.complete('e44');

    expect(events.emit).toHaveBeenCalledTimes(2);
    expect(events.emit).toHaveBeenNthCalledWith(1, 'exercise-completed', { exerciseId: 'e44', topicId: 't22' });
    expect(events.emit).toHaveBeenNthCalledWith(2, 'topic-completed', { topicId: 't22' });
  });

  it('the last exercise of the course publishes exercise, topic and course events in this order', () => {
    const events = publisher();
    const progress = createCourseProgress(patternsCourse, events);
    progress.complete('e45');
    progress.complete('e43');
    events.emit.mockClear();

    progress.complete('e44');

    expect(events.emit.mock.calls).toEqual([
      ['exercise-completed', { exerciseId: 'e44', topicId: 't22' }],
      ['topic-completed', { topicId: 't22' }],
      ['course-completed', { courseId: 'patterns' }],
    ]);
  });

  it('completing the same exercise again publishes nothing', () => {
    const events = publisher();
    const progress = createCourseProgress(patternsCourse, events);
    progress.complete('e45');
    events.emit.mockClear();

    progress.complete('e45');

    expect(events.emit).not.toHaveBeenCalled();
  });

  it('an unknown exercise throws and publishes nothing', () => {
    const events = publisher();
    const progress = createCourseProgress(patternsCourse, events);

    expect(() => progress.complete('e99')).toThrow('Unknown exercise: e99');
    expect(events.emit).not.toHaveBeenCalled();
  });

  it('subscribers of a real emitter get the events, and an unsubscribed one stops getting them', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const badges: string[] = [];
    const analytics = vi.fn();
    events.on('topic-completed', ({ topicId }) => badges.push(topicId));
    const stopAnalytics = events.on('exercise-completed', analytics);
    const progress = createCourseProgress(patternsCourse, events);

    progress.complete('e43');
    stopAnalytics();
    progress.complete('e44');

    expect(analytics).toHaveBeenCalledTimes(1);
    expect(badges).toEqual(['t22']);
  });
});
