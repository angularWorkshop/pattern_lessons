import type { Clock, Logger, ProgressApi } from './services.js';

export const consoleLogger: Logger = {
  info: (message) => console.info(message),
};

export const httpProgressApi: ProgressApi = {
  async saveProgress(lessonId, percent) {
    const response = await fetch(`https://api.edutec.example/progress/${lessonId}`, {
      method: 'PUT',
      body: JSON.stringify({ percent }),
    });
    if (!response.ok) {
      throw new Error(`Progress was not saved: ${response.status}`);
    }
  },
};

export const systemClock: Clock = {
  now: () => Date.now(),
};
