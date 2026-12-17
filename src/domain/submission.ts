export type SubmissionStatus = 'pending' | 'in-review' | 'approved' | 'changes-requested';

export interface Submission {
  id: string;
  learnerId: string;
  exerciseId: string;
  submittedAt: string;
  status: SubmissionStatus;
  mentorId: string | null;
  comment: string | null;
  version: number;
}
