import type { ProgressPercent } from './progress-percent';

export function renderBar(percent: ProgressPercent, width = 10): string {
  const filled = Math.round((percent.value / 100) * width);
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}] ${percent}`;
}
