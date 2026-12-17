import { createApiClient, type ApiClient } from './api-client.js';
import type { ErrorHandler, Send } from './http.js';

export interface Auth {
  refresh(): Promise<void>;
}

export const MAX_ATTEMPTS = 3;

// TODO: each handler takes care of one kind of error and passes everything else on.

export function refreshOn401(auth: Auth): ErrorHandler {
  throw new Error('Not implemented: refreshOn401');
}

export function retryOn429(wait: (ms: number) => Promise<void>): ErrorHandler {
  throw new Error('Not implemented: retryOn429');
}

export const notFoundAsEmpty: ErrorHandler = async (context, next) => {
  throw new Error('Not implemented: notFoundAsEmpty');
};

export function reportServerErrors(report: (status: number, url: string) => void): ErrorHandler {
  throw new Error('Not implemented: reportServerErrors');
}

export interface CourseApiDeps {
  auth: Auth;
  wait: (ms: number) => Promise<void>;
  report: (status: number, url: string) => void;
}

export function createCourseApi(send: Send, deps: CourseApiDeps): ApiClient {
  return createApiClient(send, []);
}
