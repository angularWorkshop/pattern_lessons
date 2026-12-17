// The server answered with an error status.
export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
  }
}

// No answer came back: no connection, a dropped socket, a lost response.
// The server may or may not have handled the request.
export class NetworkError extends Error {
  constructor() {
    super('Network error');
    this.name = 'NetworkError';
  }
}

const TEMPORARY_STATUSES = [408, 429, 500, 502, 503, 504];

// true for errors that may go away if the same request is sent again.
export function isTemporary(error: unknown): boolean {
  if (error instanceof NetworkError) return true;
  return error instanceof HttpError && TEMPORARY_STATUSES.includes(error.status);
}

export interface ExerciseResult {
  exerciseId: string;
  score: number;
}

export interface Receipt {
  resultId: string;
  exerciseId: string;
  score: number;
}

export interface SubmitRequest {
  headers: { 'Idempotency-Key': string };
  body: ExerciseResult;
}

export type SendResult = (request: SubmitRequest) => Promise<Receipt>;
