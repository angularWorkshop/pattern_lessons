import { CanceledError, TimeoutError } from './errors';

export type Task<T> = (signal: AbortSignal) => Promise<T>;

export function withTimeout<T>(task: Task<T>, ms: number, outer?: AbortSignal): Promise<T> {
  if (outer?.aborted) return Promise.reject(new CanceledError());

  const controller = new AbortController();

  return new Promise<T>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    };
    const stop = (reason: Error) => {
      cleanup();
      reject(reason);
      controller.abort(reason);
    };
    const onAbort = () => stop(new CanceledError());
    const timer = setTimeout(() => stop(new TimeoutError(ms)), ms);
    outer?.addEventListener('abort', onAbort);

    task(controller.signal).then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );
  });
}
