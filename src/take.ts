export function take<T>(items: Iterable<T>, count: number): T[] {
  const result: T[] = [];
  if (count <= 0) return result;
  for (const item of items) {
    result.push(item);
    if (result.length >= count) break;
  }
  return result;
}
