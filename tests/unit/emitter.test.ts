import { TypedEmitter } from '../../src/emitter.js';
import type { ProgressEvents } from '../../src/events.js';

const done = { exerciseId: 'e43', topicId: 't22' };

describe('TypedEmitter', () => {
  it('calls a listener with the payload of its own event only', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const onExercise = vi.fn();
    const onTopic = vi.fn();
    events.on('exercise-completed', onExercise);
    events.on('topic-completed', onTopic);

    events.emit('exercise-completed', done);

    expect(onExercise).toHaveBeenCalledTimes(1);
    expect(onExercise).toHaveBeenCalledWith(done);
    expect(onTopic).not.toHaveBeenCalled();
  });

  it('calls listeners in the order they subscribed', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const calls: string[] = [];
    events.on('topic-completed', () => calls.push('badge'));
    events.on('topic-completed', () => calls.push('analytics'));
    events.on('topic-completed', () => calls.push('toast'));

    events.emit('topic-completed', { topicId: 't22' });

    expect(calls).toEqual(['badge', 'analytics', 'toast']);
  });

  it('on returns a function that unsubscribes the listener', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const listener = vi.fn();
    const off = events.on('exercise-completed', listener);
    expect(events.listenerCount('exercise-completed')).toBe(1);

    off();
    events.emit('exercise-completed', done);

    expect(listener).not.toHaveBeenCalled();
    expect(events.listenerCount('exercise-completed')).toBe(0);
  });

  it('the same function subscribed twice is two subscriptions', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const listener = vi.fn();
    const offFirst = events.on('exercise-completed', listener);
    events.on('exercise-completed', listener);

    events.emit('exercise-completed', done);
    expect(listener).toHaveBeenCalledTimes(2);

    offFirst();
    offFirst();
    events.emit('exercise-completed', done);
    expect(listener).toHaveBeenCalledTimes(3);
    expect(events.listenerCount('exercise-completed')).toBe(1);
  });

  it('once calls the listener for the first event only', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const listener = vi.fn();
    events.once('topic-completed', listener);

    events.emit('topic-completed', { topicId: 't22' });
    events.emit('topic-completed', { topicId: 't23' });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ topicId: 't22' });
    expect(events.listenerCount('topic-completed')).toBe(0);
  });

  it('once can be cancelled before the event', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const listener = vi.fn();
    const off = events.once('topic-completed', listener);

    off();
    events.emit('topic-completed', { topicId: 't22' });

    expect(listener).not.toHaveBeenCalled();
  });

  it('a listener that unsubscribes during emit does not make the next one miss the event', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const second = vi.fn();
    const off = events.on('exercise-completed', () => off());
    events.on('exercise-completed', second);

    events.emit('exercise-completed', done);

    expect(second).toHaveBeenCalledTimes(1);
  });

  it('a listener added during emit gets only the next event', () => {
    const events = new TypedEmitter<ProgressEvents>();
    const late = vi.fn();
    let added = false;
    events.on('exercise-completed', () => {
      if (added) return;
      added = true;
      events.on('exercise-completed', late);
    });

    events.emit('exercise-completed', done);
    expect(late).not.toHaveBeenCalled();

    events.emit('exercise-completed', done);
    expect(late).toHaveBeenCalledTimes(1);
  });

  it('two emitters do not share listeners', () => {
    const first = new TypedEmitter<ProgressEvents>();
    const second = new TypedEmitter<ProgressEvents>();
    const listener = vi.fn();
    first.on('course-completed', listener);

    second.emit('course-completed', { courseId: 'patterns' });

    expect(listener).not.toHaveBeenCalled();
    expect(second.listenerCount('course-completed')).toBe(0);
  });
});
