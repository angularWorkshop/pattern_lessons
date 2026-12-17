export function fixedClock(iso: string) {
  const time = new Date(iso);
  return {
    now(): Date {
      return new Date(time);
    },
  };
}
