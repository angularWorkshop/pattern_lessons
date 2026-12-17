import { catalog, type Course } from '../../src/course.js';
import { evaluate, filterCourses } from '../../src/evaluate.js';
import type { Filter } from '../../src/filter.js';

const course: Course = { id: 'c', title: 'C', tags: ['patterns', 'typescript'], level: 'intermediate', hours: 24 };

const ids = (courses: Course[]) => courses.map((item) => item.id);

describe('evaluate', () => {
  it('checks tags by membership and compares level and hours', () => {
    expect(evaluate({ kind: 'compare', field: 'tag', op: '=', value: 'typescript' }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'tag', op: '=', value: 'vue' }, course)).toBe(false);
    expect(evaluate({ kind: 'compare', field: 'tag', op: '!=', value: 'vue' }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'tag', op: '!=', value: 'patterns' }, course)).toBe(false);
    expect(evaluate({ kind: 'compare', field: 'level', op: '=', value: 'intermediate' }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'level', op: '!=', value: 'intermediate' }, course)).toBe(false);
    expect(evaluate({ kind: 'compare', field: 'hours', op: '<', value: 24 }, course)).toBe(false);
    expect(evaluate({ kind: 'compare', field: 'hours', op: '<', value: 25 }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'hours', op: '>', value: 23 }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'hours', op: '=', value: 24 }, course)).toBe(true);
    expect(evaluate({ kind: 'compare', field: 'hours', op: '!=', value: 24 }, course)).toBe(false);
  });

  it('runs a tree built by hand, without the parser', () => {
    const rule: Filter = {
      kind: 'or',
      left: { kind: 'not', operand: { kind: 'compare', field: 'tag', op: '=', value: 'patterns' } },
      right: {
        kind: 'and',
        left: { kind: 'compare', field: 'hours', op: '>', value: 20 },
        right: { kind: 'compare', field: 'level', op: '!=', value: 'beginner' },
      },
    };
    expect(evaluate(rule, course)).toBe(true);
    expect(evaluate(rule, { ...course, hours: 6 })).toBe(false);
    expect(evaluate(rule, { ...course, hours: 6, tags: ['vue'] })).toBe(true);
  });
});

describe('filterCourses', () => {
  it('filters the catalog by the query from the lesson title', () => {
    expect(ids(filterCourses(catalog, 'tag = "patterns" AND level != "advanced"'))).toEqual(['patterns', 'testing']);
  });

  it('respects grouping, NOT and numbers', () => {
    expect(ids(filterCourses(catalog, '(tag = "vue" OR hours < 10) AND level != "beginner"'))).toEqual([]);
    expect(ids(filterCourses(catalog, 'tag = "vue" OR hours < 10 AND level != "beginner"'))).toEqual(['vue-start']);
    expect(ids(filterCourses(catalog, 'NOT tag = "patterns" AND hours > 10'))).toEqual(['vue-start', 'rxjs']);
    expect(ids(filterCourses(catalog, 'NOT (tag = "patterns" AND hours > 10)'))).toEqual(['ts-basics', 'vue-start', 'testing', 'rxjs']);
  });

  it('keeps the catalog order and does not change the catalog', () => {
    const before = JSON.stringify(catalog);
    const result = filterCourses(catalog, 'hours > 0');
    expect(ids(result)).toEqual(ids(catalog));
    expect(result).not.toBe(catalog);
    expect(filterCourses(catalog, 'tag = "go"')).toEqual([]);
    expect(JSON.stringify(catalog)).toBe(before);
  });

  it('throws the parse error instead of returning an empty list', () => {
    expect(() => filterCourses(catalog, 'tag = "patterns" AND')).toThrow('Unexpected end of filter');
    expect(() => filterCourses([], 'tag = "patterns')).toThrow('Unclosed string at 6');
  });
});
