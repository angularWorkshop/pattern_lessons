const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error(`Invalid renewal date: ${value}`);
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(year, month - 1, day);
  const parsed = new Date(time);
  if (parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    throw new Error(`Invalid renewal date: ${value}`);
  }
  return time;
}

export function daysUntilRenewal(renewsAt: string, today: Date): number {
  const renewal = parseDay(renewsAt);
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((renewal - start) / DAY_MS);
}
