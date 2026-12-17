import type { Enrollment } from '../enrollment';

// TODO: a builder with valid defaults (a pro plan, two sections of two lessons, nothing done)
// and scenario methods named after what a test needs. Every step returns a new builder.
export class EnrollmentBuilder {
  static create(): EnrollmentBuilder {
    throw new Error('Not implemented: EnrollmentBuilder.create');
  }

  withSections(count: number, lessonsEach = 2): EnrollmentBuilder {
    throw new Error(`Not implemented: withSections (${count}, ${lessonsEach})`);
  }

  withCompletedSection(index: number): EnrollmentBuilder {
    throw new Error(`Not implemented: withCompletedSection (${index})`);
  }

  withCompletedLessons(count: number): EnrollmentBuilder {
    throw new Error(`Not implemented: withCompletedLessons (${count})`);
  }

  withAllCompleted(): EnrollmentBuilder {
    throw new Error('Not implemented: withAllCompleted');
  }

  withCertificate(): EnrollmentBuilder {
    throw new Error('Not implemented: withCertificate');
  }

  withExpiredAccess(): EnrollmentBuilder {
    throw new Error('Not implemented: withExpiredAccess');
  }

  onFreePlan(): EnrollmentBuilder {
    throw new Error('Not implemented: onFreePlan');
  }

  build(): Enrollment {
    throw new Error('Not implemented: build');
  }
}

export function anEnrollment(): EnrollmentBuilder {
  return EnrollmentBuilder.create();
}
