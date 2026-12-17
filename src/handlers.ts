import { createApiClient, type ApiClient } from './api-client.js';
import type { ErrorHandler, Send } from './http.js';

export interface Auth {
  refresh(): Promise<void>;
}

export const MAX_ATTEMPTS = 3;

export function refreshOn401(auth: Auth): ErrorHandler {
  return async ({ request, response, retry }, next) => {
    if (response.status !== 401 || request.attempt > 1) return next();
    try {
      await auth.refresh();
    } catch {
      return { ok: false, error: 'Session expired' };
    }
    return retry();
  };
}

export function retryOn429(wait: (ms: number) => Promise<void>): ErrorHandler {
  return async ({ request, response, retry }, next) => {
    if (response.status !== 429 || request.attempt >= MAX_ATTEMPTS) return next();
    const seconds = Number(response.headers['retry-after'] ?? '1');
    await wait((Number.isFinite(seconds) && seconds > 0 ? seconds : 1) * 1000);
    return retry();
  };
}

export const notFoundAsEmpty: ErrorHandler = async ({ response }, next) =>
  response.status === 404 ? { ok: true, data: null } : next();

export function reportServerErrors(report: (status: number, url: string) => void): ErrorHandler {
  return async ({ request, response }, next) => {
    if (response.status >= 500) report(response.status, request.url);
    return next();
  };
}

export interface CourseApiDeps {
  auth: Auth;
  wait: (ms: number) => Promise<void>;
  report: (status: number, url: string) => void;
}

export function createCourseApi(send: Send, deps: CourseApiDeps): ApiClient {
  return createApiClient(send, [
    reportServerErrors(deps.report),
    refreshOn401(deps.auth),
    retryOn429(deps.wait),
    notFoundAsEmpty,
  ]);
}
