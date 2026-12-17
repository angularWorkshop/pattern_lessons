import type { ServiceDeps } from './deps.js';

const DAY = 24 * 60 * 60 * 1000;
const day = (time: number) => new Date(time).toISOString().slice(0, 10);

export interface StreakService {
  recordVisit(userId: string): Promise<void>;
  currentStreak(userId: string): Promise<number>;
  isDeadlineMissed(dueAt: string): boolean;
}

export function createStreakService({ clock, http }: ServiceDeps): StreakService {
  return {
    async recordVisit(userId) {
      await http.post(`/users/${userId}/visits`, { at: clock.now().toISOString() });
    },
    async currentStreak(userId) {
      const visits = await http.get<string[]>(`/users/${userId}/visits`);
      const days = new Set(visits.map((visit) => day(Date.parse(visit))));
      let cursor = clock.now().getTime();
      if (!days.has(day(cursor))) cursor -= DAY;
      let streak = 0;
      while (days.has(day(cursor))) {
        streak += 1;
        cursor -= DAY;
      }
      return streak;
    },
    isDeadlineMissed(dueAt) {
      return clock.now() > new Date(dueAt);
    },
  };
}
