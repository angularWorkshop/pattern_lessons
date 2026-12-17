import type { AsyncFn, Logger } from './types';

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function withLogging<A extends unknown[], R>(name: string, fn: AsyncFn<A, R>, logger: Logger): AsyncFn<A, R> {
  return async (...args) => {
    logger.info(`${name} started`);
    try {
      const result = await fn(...args);
      logger.info(`${name} succeeded`);
      return result;
    } catch (error) {
      logger.error(`${name} failed: ${describe(error)}`);
      throw error;
    }
  };
}
