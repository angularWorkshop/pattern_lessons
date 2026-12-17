import type { Enrollment, Section } from '../enrollment';
import { ACCESS_UNTIL, CERTIFICATE_ISSUED_AT, COMPLETED_AT, EXPIRED_AT } from './clock';

function makeSections(count: number, lessonsEach: number): Section[] {
  let lessonNumber = 0;
  return Array.from({ length: count }, (_, i) => ({
    id: `s${i + 1}`,
    title: `Section s${i + 1}`,
    lessons: Array.from({ length: lessonsEach }, () => ({ id: `l${++lessonNumber}`, completedAt: null })),
  }));
}

function copy(enrollment: Enrollment): Enrollment {
  return structuredClone(enrollment);
}

export class EnrollmentBuilder {
  private constructor(private readonly enrollment: Enrollment) {}

  static create(): EnrollmentBuilder {
    return new EnrollmentBuilder({
      id: 'enrollment-1',
      learner: { id: 'learner-1', name: 'Test Learner', email: 'learner@example.com' },
      courseId: 'course-1',
      plan: 'pro',
      accessUntil: ACCESS_UNTIL,
      sections: makeSections(2, 2),
      certificate: null,
    });
  }

  private with(change: (draft: Enrollment) => void): EnrollmentBuilder {
    const draft = copy(this.enrollment);
    change(draft);
    return new EnrollmentBuilder(draft);
  }

  withSections(count: number, lessonsEach = 2): EnrollmentBuilder {
    return this.with((d) => {
      d.sections = makeSections(count, lessonsEach);
      d.certificate = null;
    });
  }

  withCompletedSection(index: number): EnrollmentBuilder {
    return this.with((d) => {
      const section = d.sections[index];
      if (!section) throw new Error(`No section at index ${index}`);
      for (const lesson of section.lessons) lesson.completedAt = COMPLETED_AT;
    });
  }

  withCompletedLessons(count: number): EnrollmentBuilder {
    return this.with((d) => {
      d.sections.flatMap((s) => s.lessons).slice(0, count).forEach((lesson) => (lesson.completedAt = COMPLETED_AT));
    });
  }

  withAllCompleted(): EnrollmentBuilder {
    return this.with((d) => {
      for (const lesson of d.sections.flatMap((s) => s.lessons)) lesson.completedAt = COMPLETED_AT;
    });
  }

  withCertificate(): EnrollmentBuilder {
    return this.withAllCompleted().with((d) => {
      d.certificate = { issuedAt: CERTIFICATE_ISSUED_AT };
    });
  }

  withExpiredAccess(): EnrollmentBuilder {
    return this.with((d) => {
      d.accessUntil = EXPIRED_AT;
    });
  }

  onFreePlan(): EnrollmentBuilder {
    return this.with((d) => {
      d.plan = 'free';
    });
  }

  build(): Enrollment {
    return copy(this.enrollment);
  }
}

export function anEnrollment(): EnrollmentBuilder {
  return EnrollmentBuilder.create();
}
