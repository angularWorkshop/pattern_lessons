import { describe, expect, it } from 'vitest';
import { createTable, removeById, upsert } from '../../src/entity-table';

const a = { id: 'a', name: 'Alpha' };
const b = { id: 'b', name: 'Beta' };

describe('entity table', () => {
  it('creates a table with byId and ids in order', () => {
    expect(createTable([a, b])).toEqual({ byId: { a, b }, ids: ['a', 'b'] });
  });

  it('upsert adds a new entity at the end and replaces an existing one in place', () => {
    const table = createTable([a, b]);
    const c = { id: 'c', name: 'Gamma' };
    const renamed = { id: 'a', name: 'Alpha 2' };

    expect(upsert(table, c).ids).toEqual(['a', 'b', 'c']);
    const replaced = upsert(table, renamed);
    expect(replaced.ids).toEqual(['a', 'b']);
    expect(replaced.byId['a']).toBe(renamed);
    expect(replaced.byId['b']).toBe(b);
    expect(table.byId['a']).toBe(a);
  });

  it('removeById drops the entity and returns the same table for a missing id', () => {
    const table = createTable([a, b]);

    const removed = removeById(table, 'a');
    expect(removed).toEqual({ byId: { b }, ids: ['b'] });
    expect(table.ids).toEqual(['a', 'b']);
    expect(removeById(table, 'zzz')).toBe(table);
  });
});
