import type { EntityTable } from './entities';

export function createTable<T extends { id: string }>(items: T[]): EntityTable<T> {
  const byId: Record<string, T> = {};
  const ids: string[] = [];
  for (const item of items) {
    if (!(item.id in byId)) ids.push(item.id);
    byId[item.id] = item;
  }
  return { byId, ids };
}

export function upsert<T extends { id: string }>(table: EntityTable<T>, item: T): EntityTable<T> {
  const exists = item.id in table.byId;
  return {
    byId: { ...table.byId, [item.id]: item },
    ids: exists ? table.ids : [...table.ids, item.id],
  };
}

export function removeById<T extends { id: string }>(table: EntityTable<T>, id: string): EntityTable<T> {
  if (!(id in table.byId)) return table;
  const byId = { ...table.byId };
  delete byId[id];
  return { byId, ids: table.ids.filter((existing) => existing !== id) };
}
