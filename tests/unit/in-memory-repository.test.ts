import { describe, expect, it } from 'vitest';
import { ConcurrencyError } from '../../src/application/submission-repository';
import { createInMemorySubmissionRepository } from '../../src/testing/in-memory-submission-repository';
import { submission } from './submission-data';

describe('in-memory submission repository', () => {
  it('starts from seed data and finds a submission by id', async () => {
    const repository = createInMemorySubmissionRepository([submission({ id: 'a' }), submission({ id: 'b' })]);
    expect(await repository.get('b')).toEqual(submission({ id: 'b' }));
    expect(await repository.get('missing')).toBeNull();
    expect(createInMemorySubmissionRepository().all()).toEqual([]);
  });

  it('saves a new submission with version 0 and returns it with version 1', async () => {
    const repository = createInMemorySubmissionRepository();
    const saved = await repository.save(submission({ id: 'new', version: 0 }));
    expect(saved.version).toBe(1);
    expect(await repository.get('new')).toEqual(saved);
  });

  it('accepts a save only with the stored version and increases it', async () => {
    const repository = createInMemorySubmissionRepository([submission({ id: 'a', version: 3 })]);
    const current = (await repository.get('a'))!;
    const saved = await repository.save({ ...current, status: 'in-review', mentorId: 'm1' });
    expect(saved).toMatchObject({ status: 'in-review', mentorId: 'm1', version: 4 });
    await expect(repository.save(current)).rejects.toThrow(ConcurrencyError);
    await expect(repository.save(current)).rejects.toThrow('Submission a was changed by someone else');
    await expect(repository.save(submission({ id: 'ghost', version: 2 }))).rejects.toThrow(ConcurrencyError);
    expect((await repository.get('a'))?.version).toBe(4);
  });

  it('never shares objects with the caller', async () => {
    const seed = submission({ id: 'a' });
    const repository = createInMemorySubmissionRepository([seed]);
    seed.status = 'approved';
    const read = (await repository.get('a'))!;
    read.comment = 'changed outside';
    expect(await repository.get('a')).toEqual(submission({ id: 'a' }));
    const toSave = { ...read, comment: 'saved' };
    const saved = await repository.save(toSave);
    toSave.comment = 'changed after save';
    saved.comment = 'changed result';
    (await repository.findPending())[0]!.status = 'approved';
    repository.all()[0]!.status = 'approved';
    expect(await repository.get('a')).toMatchObject({ comment: 'saved', status: 'pending', version: 2 });
  });

  it('finds pending submissions oldest first, by id on a tie', async () => {
    const repository = createInMemorySubmissionRepository([
      submission({ id: 'late', submittedAt: '2026-12-12T09:00:00.000Z' }),
      submission({ id: 'done', submittedAt: '2026-12-01T09:00:00.000Z', status: 'approved' }),
      submission({ id: 'b', submittedAt: '2026-12-10T09:00:00.000Z' }),
      submission({ id: 'a', submittedAt: '2026-12-10T09:00:00.000Z' }),
    ]);
    expect((await repository.findPending()).map((s) => s.id)).toEqual(['a', 'b', 'late']);
  });

  it('finds submissions in review by one mentor', async () => {
    const repository = createInMemorySubmissionRepository([
      submission({ id: 'x', status: 'in-review', mentorId: 'm1', submittedAt: '2026-12-11T00:00:00.000Z' }),
      submission({ id: 'y', status: 'in-review', mentorId: 'm2' }),
      submission({ id: 'z', status: 'approved', mentorId: 'm1' }),
      submission({ id: 'w', status: 'in-review', mentorId: 'm1', submittedAt: '2026-12-09T00:00:00.000Z' }),
    ]);
    expect((await repository.findInReviewBy('m1')).map((s) => s.id)).toEqual(['w', 'x']);
    expect(await repository.findInReviewBy('nobody')).toEqual([]);
  });
});
