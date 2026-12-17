import { ConcurrencyError, type SubmissionRepository } from '../../../src/application/submission-repository';
import type { Submission } from '../../../src/domain/submission';
import type { RepositoryFactory } from '../../contract';

interface Bugs {
  sharesObjects?: boolean;
  ignoresVersion?: boolean;
  keepsVersion?: boolean;
  insertionOrder?: boolean;
  throwsOnMissing?: boolean;
  ignoresMentor?: boolean;
}

function broken(bugs: Bugs): RepositoryFactory {
  return (seed) => {
    const rows = new Map<string, Submission>(seed.map((s) => [s.id, { ...s }]));
    const out = (s: Submission) => (bugs.sharesObjects ? s : { ...s });
    const order = (list: Submission[]) =>
      bugs.insertionOrder
        ? list
        : [...list].sort((a, b) =>
            a.submittedAt === b.submittedAt ? a.id.localeCompare(b.id) : a.submittedAt.localeCompare(b.submittedAt),
          );
    const repository: SubmissionRepository = {
      async get(id) {
        const row = rows.get(id);
        if (!row && bugs.throwsOnMissing) throw new Error(`Submission ${id} not found`);
        return row ? out(row) : null;
      },
      async save(submission) {
        const stored = rows.get(submission.id)?.version ?? 0;
        if (!bugs.ignoresVersion && submission.version !== stored) throw new ConcurrencyError(submission.id);
        const saved = { ...submission, version: bugs.keepsVersion ? stored : stored + 1 };
        rows.set(saved.id, saved);
        return out(saved);
      },
      async findPending() {
        return order([...rows.values()].filter((s) => s.status === 'pending')).map(out);
      },
      async findInReviewBy(mentorId) {
        return order(
          [...rows.values()].filter((s) => s.status === 'in-review' && (bugs.ignoresMentor || s.mentorId === mentorId)),
        ).map(out);
      },
    };
    return repository;
  };
}

export const sharesObjects = broken({ sharesObjects: true });
export const ignoresVersion = broken({ ignoresVersion: true });
export const keepsVersion = broken({ keepsVersion: true });
export const insertionOrder = broken({ insertionOrder: true });
export const throwsOnMissing = broken({ throwsOnMissing: true });
export const ignoresMentor = broken({ ignoresMentor: true });
