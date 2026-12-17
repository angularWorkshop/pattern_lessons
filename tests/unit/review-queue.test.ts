import { describe, expect, it } from 'vitest';
import { claimNext, review } from '../../src/application/review-queue';
import type { SubmissionRepository } from '../../src/application/submission-repository';
import { createInMemorySubmissionRepository } from '../../src/testing/in-memory-submission-repository';
import { submission } from './submission-data';

const queue = () =>
  createInMemorySubmissionRepository([
    submission({ id: 's2', submittedAt: '2026-12-11T09:00:00.000Z' }),
    submission({ id: 's1', submittedAt: '2026-12-10T09:00:00.000Z' }),
    submission({ id: 's0', status: 'approved', mentorId: 'm9' }),
  ]);

describe('review queue use cases, run without HTTP', () => {
  it('a mentor claims the oldest pending submission', async () => {
    const repository = queue();
    const claimed = await claimNext(repository, 'm1');
    expect(claimed).toMatchObject({ id: 's1', status: 'in-review', mentorId: 'm1', version: 2 });
    expect((await repository.findInReviewBy('m1')).map((s) => s.id)).toEqual(['s1']);
    expect((await repository.findPending()).map((s) => s.id)).toEqual(['s2']);
  });

  it('returns null when nothing is pending', async () => {
    const repository = queue();
    await claimNext(repository, 'm1');
    await claimNext(repository, 'm2');
    expect(await claimNext(repository, 'm3')).toBeNull();
  });

  it('when another mentor claims the same submission first, takes the next one', async () => {
    const inner = queue();
    let raced = false;
    const racing: SubmissionRepository = {
      ...inner,
      async save(next) {
        if (!raced) {
          raced = true;
          await claimNext(inner, 'm2');
        }
        return inner.save(next);
      },
    };
    const claimed = await claimNext(racing, 'm1');
    expect(claimed).toMatchObject({ id: 's2', mentorId: 'm1' });
    expect(await inner.get('s1')).toMatchObject({ status: 'in-review', mentorId: 'm2' });
  });

  it('does not swallow other errors', async () => {
    const inner = queue();
    const broken: SubmissionRepository = { ...inner, save: async () => Promise.reject(new Error('disk full')) };
    await expect(claimNext(broken, 'm1')).rejects.toThrow('disk full');
  });

  it('approves a submission in review and stores the verdict', async () => {
    const repository = queue();
    await claimNext(repository, 'm1');
    const approved = await review(repository, { submissionId: 's1', mentorId: 'm1', verdict: 'approve', comment: '  Nice  ' });
    expect(approved).toMatchObject({ status: 'approved', comment: 'Nice', version: 3 });
    expect(await repository.get('s1')).toEqual(approved);
    const plain = await (async () => {
      await claimNext(repository, 'm1');
      return review(repository, { submissionId: 's2', mentorId: 'm1', verdict: 'approve' });
    })();
    expect(plain.comment).toBeNull();
  });

  it('requesting changes needs a comment', async () => {
    const repository = queue();
    await claimNext(repository, 'm1');
    await expect(
      review(repository, { submissionId: 's1', mentorId: 'm1', verdict: 'request-changes', comment: '   ' }),
    ).rejects.toThrow('A comment is required to request changes');
    expect((await repository.get('s1'))?.status).toBe('in-review');
    const result = await review(repository, { submissionId: 's1', mentorId: 'm1', verdict: 'request-changes', comment: 'Add tests' });
    expect(result).toMatchObject({ status: 'changes-requested', comment: 'Add tests' });
  });

  it('only the mentor who claimed a submission can review it', async () => {
    const repository = queue();
    await claimNext(repository, 'm1');
    await expect(review(repository, { submissionId: 's1', mentorId: 'm2', verdict: 'approve' })).rejects.toThrow(
      'Submission s1 is not in review by m2',
    );
    await expect(review(repository, { submissionId: 's2', mentorId: 'm1', verdict: 'approve' })).rejects.toThrow(
      'Submission s2 is not in review by m1',
    );
    await expect(review(repository, { submissionId: 'nope', mentorId: 'm1', verdict: 'approve' })).rejects.toThrow(
      'Submission nope not found',
    );
    await expect(review(repository, { submissionId: 's0', mentorId: 'm9', verdict: 'approve' })).rejects.toThrow(
      'Submission s0 is not in review by m9',
    );
  });
});
