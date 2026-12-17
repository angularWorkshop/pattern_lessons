import type { ProgressPercent } from './progress-percent';

export interface SectionCounts {
  done: number;
  total: number;
}

// TODO: the progress of the whole course from the counts of its sections.
export function overallProgress(sections: SectionCounts[]): ProgressPercent {
  throw new Error(`Not implemented: overallProgress (${sections.length})`);
}

// TODO: the label under the progress bar.
export function progressLabel(percent: ProgressPercent): string {
  throw new Error(`Not implemented: progressLabel (${percent.value})`);
}
