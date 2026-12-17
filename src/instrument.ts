import type { LoadCourse } from './course-page';
import type { Clock, Logger, TimingReport } from './types';
import { withLogging } from './with-logging';
import { withTiming } from './with-timing';

export interface InstrumentDeps {
  logger: Logger;
  clock: Clock;
  report: TimingReport;
}

export function instrumentLoadCourse(load: LoadCourse, { logger, clock, report }: InstrumentDeps): LoadCourse {
  return withTiming('loadCourse', withLogging('loadCourse', load, logger), clock, report);
}
