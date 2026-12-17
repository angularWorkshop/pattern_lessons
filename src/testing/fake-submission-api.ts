import type { Submission } from '../domain/submission';
import type { Fetch } from '../adapters/rest-submission-repository';

type Response = Awaited<ReturnType<Fetch>>;

const respond = (status: number, body: unknown): Response => {
  const text = JSON.stringify(body);
  return { status, json: async () => JSON.parse(text) as unknown };
};

/** A test double of the submissions HTTP API: the same rules as the server, data kept in memory. */
export function createFakeSubmissionApi(baseUrl: string, seed: Submission[] = []): Fetch {
  const rows = new Map(seed.map((s) => [s.id, JSON.parse(JSON.stringify(s)) as Submission]));
  const queueOrder = (a: Submission, b: Submission) =>
    a.submittedAt === b.submittedAt ? a.id.localeCompare(b.id) : a.submittedAt.localeCompare(b.submittedAt);

  return async (url, init = {}) => {
    const { pathname, searchParams } = new URL(url.replace(baseUrl, 'http://api.test'));
    const id = decodeURIComponent(pathname.split('/')[2] ?? '');
    if (pathname === '/submissions' && (init.method ?? 'GET') === 'GET') {
      const status = searchParams.get('status');
      const mentor = searchParams.get('mentor');
      const found = [...rows.values()]
        .filter((s) => s.status === status && (mentor === null || s.mentorId === mentor))
        .sort(queueOrder);
      return respond(200, found);
    }
    if (init.method === 'PUT') {
      const body = JSON.parse(init.body ?? '{}') as Submission;
      const stored = rows.get(id)?.version ?? 0;
      if (init.headers?.['If-Match'] !== String(stored)) return respond(412, { error: 'Precondition Failed' });
      const saved = { ...body, version: stored + 1 };
      rows.set(id, saved);
      return respond(200, saved);
    }
    const row = rows.get(id);
    return row ? respond(200, row) : respond(404, { error: 'Not Found' });
  };
}
