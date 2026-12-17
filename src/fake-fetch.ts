// The part of fetch and Response that the client uses.
export interface ResponseLike {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type FetchLike = (url: string, init: { signal: AbortSignal }) => Promise<ResponseLike>;

export interface FakeCall {
  url: string;
  signal: AbortSignal;
  // Answers this request. Does nothing if it was already aborted.
  respond(status: number, body?: unknown): void;
}

// A fetch whose requests wait until the test answers them.
// Like the real fetch, it rejects with signal.reason when the signal aborts.
export function createFakeFetch() {
  const calls: FakeCall[] = [];

  const fetch: FetchLike = (url, { signal }) =>
    new Promise<ResponseLike>((resolve, reject) => {
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      calls.push({
        url,
        signal,
        respond: (status, body = null) =>
          resolve({ ok: status >= 200 && status < 300, status, json: async () => body }),
      });
    });

  return {
    fetch,
    calls,
    call(index: number): FakeCall {
      const found = calls[index];
      if (!found) throw new Error(`No request number ${index}`);
      return found;
    },
  };
}
