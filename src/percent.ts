import type { Progress } from './course-node';

export function toPercent(progress: Progress): number {
  if (progress.total === 0) return 0;
  return Math.floor((progress.done * 100) / progress.total);
}
