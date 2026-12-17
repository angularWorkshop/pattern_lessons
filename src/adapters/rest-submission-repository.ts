import type { Submission } from '../domain/submission';
import { ConcurrencyError, type SubmissionRepository } from '../application/submission-repository';

export type Fetch = (url: string, init?: { method?: string; body?: string; headers?: Record<string, string> }) => Promise<{
  status: number;
  json(): Promise<unknown>;
}>;

export function createRestSubmissionRepository(baseUrl: string, fetch: Fetch): SubmissionRepository {
  const list = async (query: string) => (await (await fetch(`${baseUrl}/submissions?${query}`)).json()) as Submission[];
  return {
    async get(id) {
      const response = await fetch(`${baseUrl}/submissions/${encodeURIComponent(id)}`);
      if (response.status === 404) return null;
      return (await response.json()) as Submission;
    },
    async save(submission) {
      const response = await fetch(`${baseUrl}/submissions/${encodeURIComponent(submission.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'If-Match': String(submission.version) },
        body: JSON.stringify(submission),
      });
      if (response.status === 412) throw new ConcurrencyError(submission.id);
      return (await response.json()) as Submission;
    },
    findPending: () => list('status=pending&sort=submittedAt'),
    findInReviewBy: (mentorId) => list(`status=in-review&mentor=${encodeURIComponent(mentorId)}`),
  };
}
