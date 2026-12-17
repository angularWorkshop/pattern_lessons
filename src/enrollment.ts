export interface Lesson {
  id: string;
  completedAt: string | null;
}

export interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Enrollment {
  id: string;
  learner: { id: string; name: string; email: string };
  courseId: string;
  plan: 'free' | 'pro';
  accessUntil: string;
  sections: Section[];
  certificate: { issuedAt: string } | null;
}

export type CertificateStatus = 'issued' | 'eligible' | 'in-progress' | 'upgrade-required' | 'expired';

function allLessons(enrollment: Enrollment): Lesson[] {
  return enrollment.sections.flatMap((s) => s.lessons);
}

export function validateEnrollment(enrollment: Enrollment): void {
  if (enrollment.sections.length === 0) throw new Error('Enrollment needs at least one section');
  const ids = new Set<string>();
  for (const lesson of allLessons(enrollment)) {
    if (ids.has(lesson.id)) throw new Error(`Duplicate lesson id: ${lesson.id}`);
    ids.add(lesson.id);
  }
  for (const section of enrollment.sections) {
    if (section.lessons.length === 0) throw new Error(`Section ${section.id} has no lessons`);
  }
  if (enrollment.certificate && allLessons(enrollment).some((l) => l.completedAt === null)) {
    throw new Error('Certificate issued before every lesson was completed');
  }
}

export function certificateStatus(enrollment: Enrollment, now: Date): CertificateStatus {
  validateEnrollment(enrollment);
  if (enrollment.certificate) return 'issued';
  if (enrollment.accessUntil <= now.toISOString()) return 'expired';
  const finished = allLessons(enrollment).every((l) => l.completedAt !== null);
  if (!finished) return 'in-progress';
  return enrollment.plan === 'free' ? 'upgrade-required' : 'eligible';
}
