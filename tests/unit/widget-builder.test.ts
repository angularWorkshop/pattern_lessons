import { widget } from '../../src/widget-builder.js';

describe('widget builder', () => {
  it('without steps builds a widget with defaults for its kind', () => {
    expect(widget('streak').build()).toEqual({
      kind: 'streak',
      title: 'Study streak',
      size: { cols: 1, rows: 1 },
      position: null,
      refreshSeconds: null,
      filters: {},
      hidden: false,
    });
    expect(widget('progress').build().title).toBe('Progress');
    expect(widget('deadlines').build().title).toBe('Deadlines');
    expect(widget('chart').build().title).toBe('Chart');
  });

  it('steps chain and end up in the config', () => {
    const config = widget('chart')
      .title('  Minutes per week ')
      .size(2, 2)
      .at(3, 1)
      .refreshEvery(60)
      .filter('course', 'ts')
      .hidden()
      .build();

    expect(config).toEqual({
      kind: 'chart',
      title: 'Minutes per week',
      size: { cols: 2, rows: 2 },
      position: { col: 3, row: 1 },
      refreshSeconds: 60,
      filters: { course: 'ts' },
      hidden: true,
    });
  });

  it('size without rows is one row high', () => {
    expect(widget('chart').size(3).build().size).toEqual({ cols: 3, rows: 1 });
  });

  it('filters add up, the same key keeps the last value', () => {
    const config = widget('chart').filter('course', 'ts').filter('metric', 'minutes').filter('course', 'vue').build();

    expect(config.filters).toEqual({ course: 'vue', metric: 'minutes' });
  });

  it('a later call of the same step wins', () => {
    expect(widget('chart').title('A').title('B').size(1).size(4).build()).toMatchObject({
      title: 'B',
      size: { cols: 4, rows: 1 },
    });
  });

  it('every step returns a new builder, the old one does not change', () => {
    const base = widget('chart').size(2).refreshEvery(300);
    const withCourse = base.filter('course', 'ts').title('TS chart');

    expect(withCourse).not.toBe(base);
    expect(base.build()).toMatchObject({ title: 'Chart', filters: {}, size: { cols: 2, rows: 1 }, refreshSeconds: 300 });
    expect(withCourse.build()).toMatchObject({ title: 'TS chart', filters: { course: 'ts' } });
  });

  it('two branches from one base do not see each other', () => {
    const base = widget('chart').filter('course', 'ts');
    const minutes = base.filter('metric', 'minutes').build();
    const exercises = base.filter('metric', 'exercises').hidden().build();

    expect(minutes).toMatchObject({ filters: { course: 'ts', metric: 'minutes' }, hidden: false });
    expect(exercises).toMatchObject({ filters: { course: 'ts', metric: 'exercises' }, hidden: true });
  });

  it('build gives a new object every time, changing it does not affect the builder', () => {
    const builder = widget('chart').filter('course', 'ts').at(1, 1);
    const first = builder.build();
    first.filters.course = 'changed';
    first.size.cols = 4;
    first.position!.col = 4;

    expect(builder.build()).toMatchObject({ filters: { course: 'ts' }, size: { cols: 1 }, position: { col: 1, row: 1 } });
    expect(builder.build()).not.toBe(builder.build());
  });
});

describe('widget builder: wrong values fail on the step', () => {
  it('an empty title', () => {
    expect(() => widget('chart').title('   ')).toThrow('Widget title must not be empty');
  });

  it('a size outside 1–4 columns and 1–2 rows or not whole', () => {
    expect(() => widget('chart').size(0)).toThrow('Invalid widget size: 0x1');
    expect(() => widget('chart').size(5)).toThrow('Invalid widget size: 5x1');
    expect(() => widget('chart').size(2, 3)).toThrow('Invalid widget size: 2x3');
    expect(() => widget('chart').size(1.5)).toThrow('Invalid widget size: 1.5x1');
    expect(() => widget('chart').size(4, 2)).not.toThrow();
  });

  it('a position outside the grid', () => {
    expect(() => widget('chart').at(0, 1)).toThrow('Invalid widget position: 0,1');
    expect(() => widget('chart').at(5, 1)).toThrow('Invalid widget position: 5,1');
    expect(() => widget('chart').at(1, 0)).toThrow('Invalid widget position: 1,0');
    expect(() => widget('chart').at(4, 10)).not.toThrow();
  });

  it('a refresh more often than every 30 seconds', () => {
    expect(() => widget('chart').refreshEvery(29)).toThrow('Refresh interval must be at least 30 seconds');
    expect(() => widget('chart').refreshEvery(Number.NaN)).toThrow('Refresh interval must be at least 30 seconds');
    expect(widget('chart').refreshEvery(30).build().refreshSeconds).toBe(30);
  });

  it('build fails when the widget sticks out of the 4 columns, in any order of steps', () => {
    expect(() => widget('chart').size(2).at(4, 1).build()).toThrow('Widget does not fit: column 4 + 2 columns');
    expect(() => widget('chart').at(3, 1).size(3).build()).toThrow('Widget does not fit: column 3 + 3 columns');
    expect(widget('chart').at(3, 1).size(2).build().position).toEqual({ col: 3, row: 1 });
  });
});
