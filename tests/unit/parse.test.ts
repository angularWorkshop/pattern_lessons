import type { Filter } from '../../src/filter.js';
import { parseFilter } from '../../src/parse.js';

const tag = (value: string): Filter => ({ kind: 'compare', field: 'tag', op: '=', value });

describe('parseFilter', () => {
  it('parses one comparison', () => {
    expect(parseFilter('level != "advanced"')).toEqual({ kind: 'compare', field: 'level', op: '!=', value: 'advanced' });
    expect(parseFilter('hours < 10')).toEqual({ kind: 'compare', field: 'hours', op: '<', value: 10 });
  });

  it('binds AND tighter than OR', () => {
    expect(parseFilter('tag = "a" OR tag = "b" AND tag = "c"')).toEqual({
      kind: 'or',
      left: tag('a'),
      right: { kind: 'and', left: tag('b'), right: tag('c') },
    });
    expect(parseFilter('tag = "a" AND tag = "b" OR tag = "c"')).toEqual({
      kind: 'or',
      left: { kind: 'and', left: tag('a'), right: tag('b') },
      right: tag('c'),
    });
  });

  it('groups a chain of the same operator from the left', () => {
    expect(parseFilter('tag = "a" AND tag = "b" AND tag = "c"')).toEqual({
      kind: 'and',
      left: { kind: 'and', left: tag('a'), right: tag('b') },
      right: tag('c'),
    });
    expect(parseFilter('tag = "a" OR tag = "b" OR tag = "c"')).toEqual({
      kind: 'or',
      left: { kind: 'or', left: tag('a'), right: tag('b') },
      right: tag('c'),
    });
  });

  it('applies NOT to the nearest operand only', () => {
    expect(parseFilter('NOT tag = "a" AND tag = "b"')).toEqual({
      kind: 'and',
      left: { kind: 'not', operand: tag('a') },
      right: tag('b'),
    });
    expect(parseFilter('NOT NOT tag = "a"')).toEqual({ kind: 'not', operand: { kind: 'not', operand: tag('a') } });
  });

  it('lets parentheses change the grouping', () => {
    expect(parseFilter('(tag = "a" OR tag = "b") AND NOT (tag = "c")')).toEqual({
      kind: 'and',
      left: { kind: 'or', left: tag('a'), right: tag('b') },
      right: { kind: 'not', operand: tag('c') },
    });
  });

  it('reports a filter that ends too early', () => {
    for (const source of ['', 'tag', 'tag =', 'tag = "a" AND', '(tag = "a"', 'NOT']) {
      expect(() => parseFilter(source), source).toThrow('Unexpected end of filter');
    }
  });

  it('reports an unexpected token with its position', () => {
    expect(() => parseFilter('tag = "a" level = "b"')).toThrow('Unexpected level at 10');
    expect(() => parseFilter('tag = "a")')).toThrow('Unexpected ) at 9');
    expect(() => parseFilter('tag "a"')).toThrow('Unexpected "a" at 4');
    expect(() => parseFilter('tag = "a" and tag = "b"')).toThrow('Unexpected and at 10');
    expect(() => parseFilter('= "a"')).toThrow('Unexpected = at 0');
    expect(() => parseFilter('(tag = "a" tag = "b")')).toThrow('Unexpected tag at 11');
  });

  it('reports an unknown field', () => {
    expect(() => parseFilter('tag = "a" OR author = "Max"')).toThrow('Unknown field "author" at 13');
  });

  it('checks value types and operators before anything runs', () => {
    expect(() => parseFilter('hours = "ten"')).toThrow('Field hours needs a number value at 8');
    expect(() => parseFilter('level = 3')).toThrow('Field level needs a string value at 8');
    expect(() => parseFilter('tag > "a"')).toThrow('Operator ">" needs a number field at 4');
  });
});
