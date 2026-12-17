import { ProgressPercent } from './progress-percent';

export interface SectionCounts {
  done: number;
  total: number;
}

export function overallProgress(sections: SectionCounts[]): ProgressPercent {
  let done = 0;
  let total = 0;
  for (const section of sections) {
    done += section.done;
    total += section.total;
  }
  return ProgressPercent.fromCounts(done, total);
}

export function progressLabel(percent: ProgressPercent): string {
  if (percent.isComplete()) return 'Completed';
  if (percent.equals(ProgressPercent.of(0))) return 'Not started';
  return `${percent}`;
}
