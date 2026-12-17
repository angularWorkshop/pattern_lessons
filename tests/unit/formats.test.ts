import { describe, expect, it } from 'vitest';
import { csvFormat, jsonFormat, markdownFormat } from '../../src/formats';
import type { Report } from '../../src/report';

const report: Report = {
  title: 'Patterns: group A',
  rows: [
    { student: 'Anna', completed: 3, total: 5 },
    { student: 'Lee, Max', completed: 5, total: 5 },
  ],
};

describe('report formats', () => {
  it('CSV has a header and quotes a cell with a comma or a quote', () => {
    expect(csvFormat.render(report)).toBe('student,completed,total\nAnna,3,5\n"Lee, Max",5,5');
    expect(csvFormat.render({ title: 'x', rows: [{ student: 'Bob "B"', completed: 0, total: 1 }] })).toBe(
      'student,completed,total\n"Bob ""B""",0,1',
    );
  });

  it('JSON keeps the title and the rows, indented by two spaces', () => {
    const text = jsonFormat.render(report);

    expect(JSON.parse(text)).toEqual({ title: 'Patterns: group A', rows: report.rows });
    expect(text.split('\n')[1]).toBe('  "title": "Patterns: group A",');
  });

  it('Markdown is a heading and a table, with a pipe in a name escaped', () => {
    expect(markdownFormat.render(report)).toBe(
      '# Patterns: group A\n\n| Student | Completed |\n|---|---|\n| Anna | 3/5 |\n| Lee, Max | 5/5 |',
    );
    expect(markdownFormat.render({ title: 'x', rows: [{ student: 'A|B', completed: 1, total: 2 }] })).toContain(
      '| A\\|B | 1/2 |',
    );
  });
});
