import { ConcurrencyError } from '../../src/application/submission-repository';
import { submission, type RepositoryFactory } from '../contract';
import type { StudentCase } from '../student-case';

export const cases: StudentCase<RepositoryFactory>[] = [
  {
    name: 'get returns a stored submission and null for an unknown id',
    run: async (create) => {
      const repository = create([submission({ id: 'a' })]);
      expect(await repository.get('a')).toEqual(submission({ id: 'a' }));
      expect(await repository.get('missing')).toBeNull();
    },
  },
  {
    name: 'save with the stored version stores the change and increases the version',
    run: async (create) => {
      const repository = create([submission({ id: 'a', version: 2 })]);
      const saved = await repository.save({ ...submission({ id: 'a', version: 2 }), status: 'in-review', mentorId: 'm1' });
      expect(saved).toMatchObject({ status: 'in-review', mentorId: 'm1', version: 3 });
      expect(await repository.get('a')).toEqual(saved);
    },
  },
  {
    name: 'a new submission is saved with version 0 and gets version 1',
    run: async (create) => {
      const repository = create([]);
      expect((await repository.save(submission({ id: 'new', version: 0 }))).version).toBe(1);
    },
  },
  {
    name: 'save with a stale version throws ConcurrencyError and keeps the stored data',
    run: async (create) => {
      const repository = create([submission({ id: 'a', version: 1 })]);
      const first = (await repository.get('a'))!;
      await repository.save({ ...first, status: 'in-review', mentorId: 'm1' });
      await expect(repository.save({ ...first, status: 'in-review', mentorId: 'm2' })).rejects.toBeInstanceOf(
        ConcurrencyError,
      );
      expect(await repository.get('a')).toMatchObject({ mentorId: 'm1', version: 2 });
    },
  },
  {
    name: 'changing a returned submission does not change the stored one',
    run: async (create) => {
      const repository = create([submission({ id: 'a' })]);
      const read = (await repository.get('a'))!;
      read.status = 'approved';
      const saved = await repository.save({ ...read, status: 'in-review', mentorId: 'm1' });
      saved.comment = 'changed outside';
      expect(await repository.get('a')).toMatchObject({ status: 'in-review', comment: null });
    },
  },
  {
    name: 'findPending returns pending submissions oldest first, by id on a tie',
    run: async (create) => {
      const repository = create([
        submission({ id: 'late', submittedAt: '2026-12-12T00:00:00.000Z' }),
        submission({ id: 'done', status: 'approved', submittedAt: '2026-12-01T00:00:00.000Z' }),
        submission({ id: 'b', submittedAt: '2026-12-10T00:00:00.000Z' }),
        submission({ id: 'a', submittedAt: '2026-12-10T00:00:00.000Z' }),
      ]);
      expect((await repository.findPending()).map((s) => s.id)).toEqual(['a', 'b', 'late']);
    },
  },
  {
    name: 'findInReviewBy returns only this mentor\'s submissions in review',
    run: async (create) => {
      const repository = create([
        submission({ id: 'x', status: 'in-review', mentorId: 'm1' }),
        submission({ id: 'y', status: 'in-review', mentorId: 'm2' }),
        submission({ id: 'z', status: 'approved', mentorId: 'm1' }),
      ]);
      expect((await repository.findInReviewBy('m1')).map((s) => s.id)).toEqual(['x']);
      expect(await repository.findInReviewBy('nobody')).toEqual([]);
    },
  },
];
