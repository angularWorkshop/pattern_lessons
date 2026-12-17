import { TypedEmitter } from '../../src/emitter.js';
import type { ProgressEvents } from '../../src/events.js';
import { ProgressWidget } from '../../src/progress-widget.js';
import { WidgetHost, type Widget } from '../../src/widget-host.js';

const spyWidget = (): Widget & { mount: ReturnType<typeof vi.fn>; destroy: ReturnType<typeof vi.fn> } => ({
  mount: vi.fn(() => Promise.resolve()),
  destroy: vi.fn(),
});

describe('WidgetHost', () => {
  it('open creates and mounts the widget of the tab', () => {
    const widget = spyWidget();
    const create = vi.fn(() => widget);
    const host = new WidgetHost(create);

    host.open('progress');

    expect(create).toHaveBeenCalledWith('progress');
    expect(widget.mount).toHaveBeenCalledTimes(1);
    expect(host.activeTab()).toBe('progress');
  });

  it('opening another tab destroys the previous widget first', () => {
    const widgets = [spyWidget(), spyWidget()];
    const host = new WidgetHost(() => widgets.shift()!);
    const [first, second] = widgets as [ReturnType<typeof spyWidget>, ReturnType<typeof spyWidget>];

    host.open('progress');
    host.open('badges');

    expect(first.destroy).toHaveBeenCalledTimes(1);
    expect(second.destroy).not.toHaveBeenCalled();
    expect(host.activeTab()).toBe('badges');
  });

  it('switching tabs ten times keeps one set of subscriptions on the emitter', async () => {
    vi.useFakeTimers();
    const events = new TypedEmitter<ProgressEvents>();
    const host = new WidgetHost(
      () =>
        new ProgressWidget({
          events,
          view: { render: vi.fn() },
          analytics: { track: vi.fn() },
          loadSummary: () => Promise.resolve({ done: 0, total: 3 }),
        }),
    );

    for (let i = 0; i < 10; i += 1) host.open(i % 2 === 0 ? 'progress' : 'badges');
    await vi.runOnlyPendingTimersAsync();

    expect(events.listenerCount('exercise-completed')).toBe(1);
    expect(events.listenerCount('course-completed')).toBe(1);
    expect(vi.getTimerCount()).toBe(1);
    vi.useRealTimers();
  });

  it('close destroys the widget once and leaves no active tab', () => {
    const widget = spyWidget();
    const host = new WidgetHost(() => widget);
    host.open('progress');

    host.close();
    host.close();

    expect(widget.destroy).toHaveBeenCalledTimes(1);
    expect(host.activeTab()).toBeNull();
  });
});
