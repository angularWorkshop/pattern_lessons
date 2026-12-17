import type { Submission } from '../domain/submission';
import { ConcurrencyError, type SubmissionRepository } from './submission-repository';

export async function claimNext(repository: SubmissionRepository, mentorId: string): Promise<Submission | null> {
  for (;;) {
    const [next] = await repository.findPending();
    if (!next) return null;
    try {
      return await repository.save({ ...next, status: 'in-review', mentorId });
    } catch (error) {
      if (!(error instanceof ConcurrencyError)) throw error;
    }
  }
}

export interface ReviewCommand {
  submissionId: string;
  mentorId: string;
  verdict: 'approve' | 'request-changes';
  comment?: string;
}

export async function review(repository: SubmissionRepository, command: ReviewCommand): Promise<Submission> {
  const submission = await repository.get(command.submissionId);
  if (!submission) throw new Error(`Submission ${command.submissionId} not found`);
  if (submission.status !== 'in-review' || submission.mentorId !== command.mentorId) {
    throw new Error(`Submission ${command.submissionId} is not in review by ${command.mentorId}`);
  }
  const comment = command.comment?.trim() || null;
  if (command.verdict === 'request-changes' && comment === null) {
    throw new Error('A comment is required to request changes');
  }
  return repository.save({
    ...submission,
    status: command.verdict === 'approve' ? 'approved' : 'changes-requested',
    comment,
  });
}
