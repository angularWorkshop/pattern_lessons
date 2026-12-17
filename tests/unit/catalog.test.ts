import { describe, expect, it, vi } from 'vitest';
import { COURSE_TTL_MS, SEARCH_TTL_MS, createCatalog } from '../../src/catalog';
import type { CatalogApi, Course } from '../../src/types';

function fakeApi() {
  const titles: Record<string, string> = { patterns: 'Design Patterns', vue: 'Vue' };
  const api = {
    getCourse: vi.fn(async (id: string): Promise<Course> => ({ id, title: titles[id] ?? 'Unknown' })),
    search: vi.fn(async (query: string, page: number): Promise<Course[]> => [{ id: `${query}-${page}`, title: query }]),
    renameCourse: vi.fn(async (id: string, title: string) => {
      titles[id] = title;
    }),
  } satisfies CatalogApi;
  return api;
}

function setup() {
  const api = fakeApi();
  const clock = { time: 0, now: () => clock.time };
  return { api, clock, catalog: createCatalog(api, clock) };
}

describe('createCatalog', () => {
  it('a course is loaded once and then comes from the cache', async () => {
    const { api, catalog } = setup();

    expect(await catalog.getCourse('patterns')).toEqual({ id: 'patterns', title: 'Design Patterns' });
    await catalog.getCourse('patterns');

    expect(api.getCourse).toHaveBeenCalledTimes(1);
  });

  it('search treats spaces and letter case as the same query', async () => {
    const { api, catalog } = setup();

    await catalog.search('Patterns', 1);
    await catalog.search('  patterns ', 1);
    await catalog.search('patterns', 2);

    expect(api.search).toHaveBeenCalledTimes(2);
    expect(api.search).toHaveBeenNthCalledWith(1, 'patterns', 1);
    expect(api.search).toHaveBeenNthCalledWith(2, 'patterns', 2);
  });

  it('search results live 10 seconds, courses live a minute', async () => {
    const { api, clock, catalog } = setup();
    await catalog.getCourse('vue');
    await catalog.search('vue', 1);

    clock.time = SEARCH_TTL_MS;
    await catalog.getCourse('vue');
    await catalog.search('vue', 1);
    expect(api.search).toHaveBeenCalledTimes(2);
    expect(api.getCourse).toHaveBeenCalledTimes(1);

    clock.time = COURSE_TTL_MS;
    await catalog.getCourse('vue');
    expect(api.getCourse).toHaveBeenCalledTimes(2);
    expect([COURSE_TTL_MS, SEARCH_TTL_MS]).toEqual([60_000, 10_000]);
  });

  it('after a rename the course and the search are loaded fresh, other courses stay cached', async () => {
    const { api, catalog } = setup();
    await catalog.getCourse('patterns');
    await catalog.getCourse('vue');
    await catalog.search('design', 1);

    await catalog.renameCourse('patterns', 'Patterns in TypeScript');

    expect(api.renameCourse).toHaveBeenCalledWith('patterns', 'Patterns in TypeScript');
    expect(await catalog.getCourse('patterns')).toEqual({ id: 'patterns', title: 'Patterns in TypeScript' });
    await catalog.getCourse('vue');
    await catalog.search('design', 1);
    expect(api.getCourse).toHaveBeenCalledTimes(3);
    expect(api.search).toHaveBeenCalledTimes(2);
  });

  it('a failed rename keeps the cache and passes the error on', async () => {
    const { api, catalog } = setup();
    await catalog.getCourse('patterns');
    api.renameCourse.mockRejectedValueOnce(new Error('Forbidden'));

    await expect(catalog.renameCourse('patterns', 'X')).rejects.toThrow('Forbidden');
    await catalog.getCourse('patterns');

    expect(api.getCourse).toHaveBeenCalledTimes(1);
  });
});
