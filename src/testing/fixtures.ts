import type { Enrollment } from '../enrollment';
import { anEnrollment } from './enrollment-builder';

export const fixtures = {
  newcomer: (): Enrollment => anEnrollment().build(),
  halfway: (): Enrollment => anEnrollment().withCompletedSection(0).build(),
  finishedWithoutCertificate: (): Enrollment => anEnrollment().withAllCompleted().build(),
  graduated: (): Enrollment => anEnrollment().withCertificate().build(),
  expiredHalfway: (): Enrollment => anEnrollment().withCompletedSection(0).withExpiredAccess().build(),
  freePlanFinished: (): Enrollment => anEnrollment().onFreePlan().withAllCompleted().build(),
  longCourseStarted: (): Enrollment => anEnrollment().withSections(3, 3).withCompletedLessons(4).build(),
};
