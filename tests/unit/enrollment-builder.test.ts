import { describe, expect, it } from 'vitest';
import { certificateStatus, validateEnrollment } from '../../src/enrollment';
import { COMPLETED_AT, TEST_NOW } from '../../src/testing/clock';
import { anEnrollment } from '../../src/testing/enrollment-builder';

const completedIds = (builder: ReturnType<typeof anEnrollment>) =>
  builder
    .build()
    .sections.flatMap((s) => s.lessons)
    .filter((l) => l.completedAt !== null)
    .map((l) => l.id);

describe('anEnrollment builder', () => {
  it('builds a valid pro enrollment with two sections of two lessons, nothing done', () => {
    const enrollment = anEnrollment().build();
    expect(() => validateEnrollment(enrollment)).not.toThrow();
    expect(enrollment.plan).toBe('pro');
    expect(enrollment.sections.map((s) => s.lessons.map((l) => l.id))).toEqual([['l1', 'l2'], ['l3', 'l4']]);
    expect(certificateStatus(enrollment, TEST_NOW)).toBe('in-progress');
  });

  it('withCompletedSection completes every lesson of one section', () => {
    expect(completedIds(anEnrollment().withCompletedSection(1))).toEqual(['l3', 'l4']);
    expect(anEnrollment().withCompletedSection(0).build().sections[0]?.lessons[0]?.completedAt).toBe(COMPLETED_AT);
    expect(() => anEnrollment().withCompletedSection(5)).toThrow('No section at index 5');
  });

  it('withCompletedLessons completes the first lessons in course order', () => {
    expect(completedIds(anEnrollment().withSections(3, 3).withCompletedLessons(4))).toEqual(['l1', 'l2', 'l3', 'l4']);
    expect(completedIds(anEnrollment().withCompletedLessons(0))).toEqual([]);
  });

  it('withSections numbers sections and lessons through the course', () => {
    const enrollment = anEnrollment().withSections(3, 1).build();
    expect(enrollment.sections.map((s) => [s.id, s.title, s.lessons.map((l) => l.id)])).toEqual([
      ['s1', 'Section s1', ['l1']],
      ['s2', 'Section s2', ['l2']],
      ['s3', 'Section s3', ['l3']],
    ]);
  });

  it('scenario methods give the states certificateStatus cares about', () => {
    expect(certificateStatus(anEnrollment().withAllCompleted().build(), TEST_NOW)).toBe('eligible');
    expect(certificateStatus(anEnrollment().withCertificate().build(), TEST_NOW)).toBe('issued');
    expect(certificateStatus(anEnrollment().withAllCompleted().withExpiredAccess().build(), TEST_NOW)).toBe('expired');
    expect(certificateStatus(anEnrollment().onFreePlan().withAllCompleted().build(), TEST_NOW)).toBe('upgrade-required');
  });

  it('withCertificate always gives a valid enrollment', () => {
    const enrollment = anEnrollment().withSections(4, 3).withCertificate().build();
    expect(() => validateEnrollment(enrollment)).not.toThrow();
    expect(enrollment.sections.flatMap((s) => s.lessons).every((l) => l.completedAt === COMPLETED_AT)).toBe(true);
  });

  it('every step returns a new builder and every build a fresh object', () => {
    const base = anEnrollment();
    const done = base.withAllCompleted();
    expect(completedIds(base)).toEqual([]);
    expect(completedIds(done)).toHaveLength(4);
    base.onFreePlan();
    expect(base.build().plan).toBe('pro');
    const first = done.build();
    first.sections[0]!.lessons[0]!.completedAt = null;
    first.learner.name = 'Changed';
    expect(done.build().sections[0]?.lessons[0]?.completedAt).toBe(COMPLETED_AT);
    expect(done.build().learner.name).toBe('Test Learner');
  });
});
