export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  cancel(): void;
}

// TODO: call fn only when the calls have stopped for ms milliseconds,
// with the arguments of the last call. cancel() drops the waiting call.
export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number): Debounced<A> {
  throw new Error('Not implemented: debounce');
}
