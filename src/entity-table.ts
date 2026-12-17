import type { EntityTable } from './entities';

// TODO: a table keeps every entity once, by id, and remembers the order of ids.
// Changes return a new table and never touch the old one.
export function createTable<T extends { id: string }>(items: T[]): EntityTable<T> {
  void items;
  throw new Error('Not implemented: createTable');
}

export function upsert<T extends { id: string }>(table: EntityTable<T>, item: T): EntityTable<T> {
  void table;
  void item;
  throw new Error('Not implemented: upsert');
}

export function removeById<T extends { id: string }>(table: EntityTable<T>, id: string): EntityTable<T> {
  void table;
  void id;
  throw new Error('Not implemented: removeById');
}
