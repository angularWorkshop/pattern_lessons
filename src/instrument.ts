import type { LoadCourse } from './course-page';
import type { Clock, Logger, TimingReport } from './types';
import { withLogging } from './with-logging';
import { withTiming } from './with-timing';

export interface InstrumentDeps {
  logger: Logger;
  clock: Clock;
  report: TimingReport;
}

// TODO: wrap load in both decorators under the name 'loadCourse'.
export function instrumentLoadCourse(load: LoadCourse, { logger, clock, report }: InstrumentDeps): LoadCourse {
  throw new Error('Not implemented: instrumentLoadCourse');
}
