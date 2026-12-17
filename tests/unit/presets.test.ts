import { studentDashboard } from '../../src/presets.js';

describe('student dashboard preset', () => {
  it('two charts from one base builder keep their own titles and filters', () => {
    const [, , minutes, exercises] = studentDashboard('ts');

    expect(minutes).toEqual({
      kind: 'chart',
      title: 'Minutes per week',
      size: { cols: 2, rows: 1 },
      position: { col: 1, row: 2 },
      refreshSeconds: 300,
      filters: { metric: 'minutes', course: 'ts' },
      hidden: false,
    });
    expect(exercises).toEqual({
      kind: 'chart',
      title: 'Exercises done',
      size: { cols: 2, rows: 1 },
      position: { col: 3, row: 2 },
      refreshSeconds: 300,
      filters: { course: 'ts' },
      hidden: false,
    });
  });

  it('a second dashboard is not affected by the first one', () => {
    studentDashboard('ts');
    const [progress, streak, , exercises] = studentDashboard('vue');

    expect(progress).toMatchObject({ title: 'My progress', filters: { course: 'vue' }, position: { col: 1, row: 1 } });
    expect(streak).toMatchObject({ title: 'Study streak', position: { col: 3, row: 1 }, filters: {} });
    expect(exercises?.filters).toEqual({ course: 'vue' });
  });
});
