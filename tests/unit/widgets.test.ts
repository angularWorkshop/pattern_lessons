import { WIDGET_DEFAULTS } from '../../src/widget.js';
import { createWidget, duplicateWidget, resetSettings } from '../../src/widgets.js';

const monday = new Date('2026-12-14T09:00:00Z');
const tuesday = new Date('2026-12-15T09:00:00Z');

describe('widgets: create, duplicate, reset', () => {
  it('a new widget gets the defaults of its kind, an id and a time', () => {
    expect(createWidget('w1', 'progress', monday)).toEqual({
      id: 'w1',
      kind: 'progress',
      title: 'Course progress',
      layout: { col: 1, row: 1, cols: 2 },
      settings: { filters: {}, hiddenSeries: [], colors: { line: '#4c8dff', background: '#0c1523' } },
      updatedAt: monday,
    });
  });

  it('two widgets of one kind do not share filters, series, colors or layout', () => {
    const first = createWidget('w1', 'progress', monday);
    const second = createWidget('w2', 'progress', monday);

    first.settings.filters['course'] = 'ts';
    first.settings.hiddenSeries.push('quizzes');
    first.settings.colors.line = '#f0875a';
    first.layout.col = 3;

    for (const widget of [second, createWidget('w3', 'progress', monday)]) {
      expect(widget.settings).toEqual({ filters: {}, hiddenSeries: [], colors: { line: '#4c8dff', background: '#0c1523' } });
      expect(widget.layout).toEqual({ col: 1, row: 1, cols: 2 });
    }
    expect(WIDGET_DEFAULTS.progress.settings.filters).toEqual({});
    expect(WIDGET_DEFAULTS.progress.layout.col).toBe(1);
  });

  it('a duplicate goes one row lower and gets "(copy)" in the title', () => {
    const original = createWidget('w1', 'chart', monday);
    const copy = duplicateWidget(original, 'w2', tuesday);

    expect(copy.id).toBe('w2');
    expect(copy.title).toBe('Minutes per week (copy)');
    expect(copy.layout).toEqual({ col: 1, row: 2, cols: 4 });
    expect(copy.settings).toEqual(original.settings);
    expect(copy.updatedAt).toBe(tuesday);
    expect(original.layout.row).toBe(1);
  });

  it('changing a duplicate does not change the original', () => {
    const original = createWidget('w1', 'chart', monday);
    const copy = duplicateWidget(original, 'w2', tuesday);

    copy.settings.filters['period'] = 'month';
    copy.settings.hiddenSeries.push('videos');
    copy.settings.colors.background = '#ffffff';

    expect(original.settings).toEqual({
      filters: { period: 'week' },
      hiddenSeries: [],
      colors: { line: '#685cff', background: '#0c1523' },
    });
  });

  it('reset gives the default settings, keeps title and layout, and the result can be changed safely', () => {
    const widget = createWidget('w1', 'chart', monday);
    widget.title = 'My minutes';
    widget.layout.row = 4;
    widget.settings = { filters: { course: 'vue' }, hiddenSeries: ['videos'], colors: { line: '#000000', background: '#111111' } };

    const reset = resetSettings(widget, tuesday);
    expect(reset.title).toBe('My minutes');
    expect(reset.layout.row).toBe(4);
    expect(reset.updatedAt).toBe(tuesday);
    expect(reset.settings).toEqual({ filters: { period: 'week' }, hiddenSeries: [], colors: { line: '#685cff', background: '#0c1523' } });

    reset.settings.filters['course'] = 'ts';
    reset.settings.hiddenSeries.push('quizzes');

    expect(resetSettings(widget, tuesday).settings.filters).toEqual({ period: 'week' });
    expect(WIDGET_DEFAULTS.chart.settings.hiddenSeries).toEqual([]);
  });
});
