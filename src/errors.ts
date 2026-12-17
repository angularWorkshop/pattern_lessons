// The server answered with an error status.
export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
  }
}

// The request took longer than allowed and was stopped.
export class TimeoutError extends Error {
  constructor(readonly ms: number) {
    super(`Request timed out after ${ms} ms`);
    this.name = 'TimeoutError';
  }
}

// The caller canceled the request: the user left the page, typed a new query.
export class CanceledError extends Error {
  constructor() {
    super('Request was canceled');
    this.name = 'CanceledError';
  }
}
