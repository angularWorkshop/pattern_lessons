import { TypedEmitter } from '../../src/emitter.js';
import type { ProgressEvents } from '../../src/events.js';
import { HEARTBEAT_MS, ProgressWidget, type ProgressSummary } from '../../src/progress-widget.js';

const completed = { exerciseId: 'e44', topicId: 't22' };

function setup(summary: ProgressSummary = { done: 2, total: 5 }) {
  const events = new TypedEmitter<ProgressEvents>();
  const view = { render: vi.fn() };
  const analytics = { track: vi.fn() };
  const widget = new ProgressWidget({ events, view, analytics, loadSummary: () => Promise.resolve(summary) });
  return { events, view, analytics, widget };
}

const tracked = (analytics: { track: ReturnType<typeof vi.fn> }, name: string) =>
  analytics.track.mock.calls.filter(([event]) => event === name).length;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ProgressWidget', () => {
  it('mount renders the loaded summary', async () => {
    const { view, widget } = setup();

    await widget.mount();

    expect(view.render).toHaveBeenLastCalledWith('2 of 5 exercises');
  });

  it('a completed exercise updates the text, a completed course shows the final text', async () => {
    const { events, view, widget } = setup();
    await widget.mount();

    events.emit('exercise-completed', completed);
    expect(view.render).toHaveBeenLastCalledWith('3 of 5 exercises');

    events.emit('course-completed', { courseId: 'patterns' });
    expect(view.render).toHaveBeenLastCalledWith('Course complete');
  });

  it('destroy leaves no subscriptions on the emitter', async () => {
    const { events, widget } = setup();
    await widget.mount();

    widget.destroy();

    expect(events.listenerCount('exercise-completed')).toBe(0);
    expect(events.listenerCount('course-completed')).toBe(0);
  });

  it('after destroy the widget does not react to events', async () => {
    const { events, view, widget } = setup();
    await widget.mount();
    widget.destroy();
    view.render.mockClear();

    events.emit('exercise-completed', completed);
    events.emit('course-completed', { courseId: 'patterns' });

    expect(view.render).not.toHaveBeenCalled();
  });

  it('sends a heartbeat every 30 s while mounted and stops after destroy', async () => {
    const { analytics, widget } = setup();
    await widget.mount();

    vi.advanceTimersByTime(HEARTBEAT_MS * 2);
    expect(tracked(analytics, 'progress-widget:visible')).toBe(2);

    widget.destroy();
    vi.advanceTimersByTime(HEARTBEAT_MS * 3);
    expect(tracked(analytics, 'progress-widget:visible')).toBe(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('a summary that arrives after destroy is not rendered', async () => {
    let resolve: (summary: ProgressSummary) => void = () => {};
    const events = new TypedEmitter<ProgressEvents>();
    const view = { render: vi.fn() };
    const widget = new ProgressWidget({
      events,
      view,
      analytics: { track: vi.fn() },
      loadSummary: () => new Promise((done) => (resolve = done)),
    });

    const mounting = widget.mount();
    widget.destroy();
    resolve({ done: 1, total: 5 });
    await mounting;

    expect(view.render).not.toHaveBeenCalled();
  });

  it('a second destroy does nothing', async () => {
    const { analytics, widget } = setup();
    await widget.mount();

    widget.destroy();
    widget.destroy();

    expect(tracked(analytics, 'progress-widget:closed')).toBe(1);
  });

  it('destroying one widget does not touch another on the same emitter', async () => {
    const first = setup();
    const view = { render: vi.fn() };
    const second = new ProgressWidget({
      events: first.events,
      view,
      analytics: { track: vi.fn() },
      loadSummary: () => Promise.resolve({ done: 0, total: 3 }),
    });
    await first.widget.mount();
    await second.mount();

    first.widget.destroy();
    first.events.emit('exercise-completed', completed);

    expect(view.render).toHaveBeenLastCalledWith('1 of 3 exercises');
    expect(first.events.listenerCount('exercise-completed')).toBe(1);
  });
});
