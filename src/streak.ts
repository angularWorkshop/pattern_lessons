const DAY = 24 * 60 * 60 * 1000;
const day = (time: number) => new Date(time).toISOString().slice(0, 10);

export interface StreakService {
  recordVisit(userId: string): Promise<void>;
  currentStreak(userId: string): Promise<number>;
  isDeadlineMissed(dueAt: string): boolean;
}

// TODO: the service takes the time and the network straight from the platform (new Date(), fetch).
// Make it receive both as dependencies, so tests can control the time and the answers.
export function createStreakService(): StreakService {
  return {
    async recordVisit(userId) {
      await fetch(`/users/${userId}/visits`, { method: 'POST', body: JSON.stringify({ at: new Date().toISOString() }) });
    },
    async currentStreak(userId) {
      const response = await fetch(`/users/${userId}/visits`);
      const visits = (await response.json()) as string[];
      const days = new Set(visits.map((visit) => day(Date.parse(visit))));
      let cursor = Date.now();
      if (!days.has(day(cursor))) cursor -= DAY;
      let streak = 0;
      while (days.has(day(cursor))) {
        streak += 1;
        cursor -= DAY;
      }
      return streak;
    },
    isDeadlineMissed(dueAt) {
      return new Date() > new Date(dueAt);
    },
  };
}
