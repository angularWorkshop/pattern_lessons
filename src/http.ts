// The server answered with an error status.
export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
  }
}

// The request never got an answer: no connection, DNS, a dropped socket.
export class NetworkError extends Error {
  constructor() {
    super('Network error');
    this.name = 'NetworkError';
  }
}

export interface Course {
  id: string;
  title: string;
}

export interface CourseApi {
  getCourse(id: string): Promise<Course>;
}
