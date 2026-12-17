import type { Deadline, ServiceDeps } from './deps.js';

const HOUR = 60 * 60 * 1000;

export interface ReminderService {
  pendingReminders(userId: string): Promise<string[]>;
}

export function createReminderService({ clock, http }: ServiceDeps): ReminderService {
  return {
    async pendingReminders(userId) {
      const deadlines = await http.get<Deadline[]>(`/users/${userId}/deadlines`);
      const now = clock.now().getTime();
      return deadlines
        .map((deadline) => ({ ...deadline, left: Date.parse(deadline.dueAt) - now }))
        .filter((deadline) => deadline.left > 0 && deadline.left <= 24 * HOUR)
        .sort((a, b) => a.left - b.left)
        .map((deadline) => `${deadline.lessonTitle} is due in ${Math.ceil(deadline.left / HOUR)} h`);
    },
  };
}
