export interface Logger {
  info(message: string): void;
}

export interface ProgressApi {
  saveProgress(lessonId: string, percent: number): Promise<void>;
}

export interface Clock {
  now(): number;
}

export interface Services {
  logger: Logger;
  api: ProgressApi;
  clock: Clock;
}

export interface Registry<S> {
  register<K extends keyof S>(key: K, service: S[K]): void;
  get<K extends keyof S>(key: K): S[K];
}

export interface ProgressTracker {
  completeLesson(lessonId: string): Promise<void>;
}
