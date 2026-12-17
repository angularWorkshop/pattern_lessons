import type { Widget } from '../../src/widget.js';
import { moveWidget, setFilter, toggleSeries } from '../../src/widget-updates.js';
import { createWidget } from '../../src/widgets.js';

const monday = new Date('2026-12-14T09:00:00Z');
const tuesday = new Date('2026-12-15T09:00:00Z');

describe('widget updates leave the old widget as it was', () => {
  it('setFilter returns a widget with the filter and leaves the old one unchanged', () => {
    const before = createWidget('w1', 'chart', monday);
    const after = setFilter(before, 'course', 'ts', tuesday);

    expect(after.settings.filters).toEqual({ period: 'week', course: 'ts' });
    expect(after.updatedAt).toBe(tuesday);
    expect(before.settings.filters).toEqual({ period: 'week' });
    expect(before.updatedAt).toBe(monday);
  });

  it('a filter set on one widget does not show up in a widget created later', () => {
    setFilter(createWidget('w1', 'chart', monday), 'course', 'ts', tuesday);

    expect(createWidget('w2', 'chart', tuesday).settings.filters).toEqual({ period: 'week' });
  });

  it('toggleSeries hides and shows a series and leaves the old widget unchanged', () => {
    const start = createWidget('w1', 'chart', monday);
    const hidden = toggleSeries(start, 'videos', tuesday);
    const shown = toggleSeries(hidden, 'videos', tuesday);

    expect(hidden.settings.hiddenSeries).toEqual(['videos']);
    expect(shown.settings.hiddenSeries).toEqual([]);
    expect(start.settings.hiddenSeries).toEqual([]);
    expect(hidden.settings.hiddenSeries).toEqual(['videos']);
  });

  it('moveWidget changes the position of the new widget only', () => {
    const before = createWidget('w1', 'progress', monday);
    const after = moveWidget(before, 3, 2, tuesday);

    expect(after.layout).toEqual({ col: 3, row: 2, cols: 2 });
    expect(before.layout).toEqual({ col: 1, row: 1, cols: 2 });
  });

  it('every step of an undo history stays as it was', () => {
    const history: Widget[] = [createWidget('w1', 'chart', monday)];
    const step = (update: (widget: Widget) => Widget) => {
      const last = history[history.length - 1];
      if (!last) throw new Error('empty history');
      history.push(update(last));
    };

    step((w) => setFilter(w, 'course', 'ts', tuesday));
    step((w) => toggleSeries(w, 'videos', tuesday));
    step((w) => setFilter(w, 'period', 'month', tuesday));
    step((w) => toggleSeries(w, 'quizzes', tuesday));

    expect(history.map((w) => w.settings.filters)).toEqual([
      { period: 'week' },
      { period: 'week', course: 'ts' },
      { period: 'week', course: 'ts' },
      { period: 'month', course: 'ts' },
      { period: 'month', course: 'ts' },
    ]);
    expect(history.map((w) => w.settings.hiddenSeries)).toEqual([[], [], ['videos'], ['videos'], ['videos', 'quizzes']]);
  });
});
