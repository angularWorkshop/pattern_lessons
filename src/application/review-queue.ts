import type { Submission } from '../domain/submission';
import type { SubmissionRepository } from './submission-repository';

// TODO: take the oldest pending submission for the mentor; if someone else took it first, take the next one.
export async function claimNext(repository: SubmissionRepository, mentorId: string): Promise<Submission | null> {
  throw new Error(`Not implemented: claimNext (${typeof repository}, ${mentorId})`);
}

export interface ReviewCommand {
  submissionId: string;
  mentorId: string;
  verdict: 'approve' | 'request-changes';
  comment?: string;
}

export async function review(repository: SubmissionRepository, command: ReviewCommand): Promise<Submission> {
  throw new Error(`Not implemented: review (${typeof repository}, ${command.submissionId})`);
}
