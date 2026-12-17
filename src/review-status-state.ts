import type { Review } from './types';

export type ReviewStatusState =
  | { status: 'idle' }
  | { status: 'loading'; submissionId: string }
  | { status: 'error'; submissionId: string; message: string }
  | { status: 'success'; submissionId: string; review: Review };
