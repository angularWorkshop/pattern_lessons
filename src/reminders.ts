import type { Deadline } from './deps.js';

const HOUR = 60 * 60 * 1000;

export interface ReminderService {
  pendingReminders(userId: string): Promise<string[]>;
}

// TODO: same problem as in streak.ts: the time and the network come from the platform directly.
export function createReminderService(): ReminderService {
  return {
    async pendingReminders(userId) {
      const response = await fetch(`/users/${userId}/deadlines`);
      const deadlines = (await response.json()) as Deadline[];
      const now = Date.now();
      return deadlines
        .map((deadline) => ({ ...deadline, left: Date.parse(deadline.dueAt) - now }))
        .filter((deadline) => deadline.left > 0 && deadline.left <= 24 * HOUR)
        .sort((a, b) => a.left - b.left)
        .map((deadline) => `${deadline.lessonTitle} is due in ${Math.ceil(deadline.left / HOUR)} h`);
    },
  };
}
