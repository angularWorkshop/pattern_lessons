import { createHttpProgressReader } from '../src/http-reader.js';
import { createLocalProgressReader } from '../src/local-reader.js';
import type { Progress, ReaderFactory } from '../src/progress-reader.js';

// Both real readers, each seeded through its own fake: a fake browser storage and a fake API.

export const localReaderFactory: ReaderFactory = (seed) => {
  const json = JSON.stringify(Object.fromEntries(seed.map((progress) => [progress.courseId, progress])));
  return createLocalProgressReader({ getItem: (key) => (key === 'progress' ? json : null) });
};

export const httpReaderFactory: ReaderFactory = (seed) => {
  const byId = new Map(seed.map((progress) => [progress.courseId, JSON.stringify(progress)]));
  const ids = JSON.stringify(seed.map((progress) => progress.courseId));
  return createHttpProgressReader(async (url) => {
    if (url === '/progress') return { status: 200, json: async () => JSON.parse(ids) as string[] };
    const body = byId.get(decodeURIComponent(url.replace('/progress/', '')));
    return body ? { status: 200, json: async () => JSON.parse(body) as Progress } : { status: 404, json: async () => null };
  });
};
