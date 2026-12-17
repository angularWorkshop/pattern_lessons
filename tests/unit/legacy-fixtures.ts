import type { Enrollment } from '../../src/enrollment';

// The scenarios as they were before the rewrite. The new fixtures must build exactly the same data.
export const legacyFixtures = {
  newcomer: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: null },
          { id: 'l2', completedAt: null },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: null },
          { id: 'l4', completedAt: null },
        ],
      },
    ],
    certificate: null,
  }),
  halfway: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: null },
          { id: 'l4', completedAt: null },
        ],
      },
    ],
    certificate: null,
  }),
  finishedWithoutCertificate: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l4', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
    ],
    certificate: null,
  }),
  graduated: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l4', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
    ],
    certificate: { issuedAt: '2026-12-02T10:00:00.000Z' },
  }),
  expiredHalfway: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2026-11-30T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: null },
          { id: 'l4', completedAt: null },
        ],
      },
    ],
    certificate: null,
  }),
  freePlanFinished: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'free',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l3', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l4', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
    ],
    certificate: null,
  }),
  longCourseStarted: (): Enrollment => ({
    id: 'enrollment-1',
    learner: {
      id: 'learner-1',
      name: 'Test Learner',
      email: 'learner@example.com',
    },
    courseId: 'course-1',
    plan: 'pro',
    accessUntil: '2027-06-01T00:00:00.000Z',
    sections: [
      {
        id: 's1',
        title: 'Section s1',
        lessons: [
          { id: 'l1', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l2', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l3', completedAt: '2026-12-01T10:00:00.000Z' },
        ],
      },
      {
        id: 's2',
        title: 'Section s2',
        lessons: [
          { id: 'l4', completedAt: '2026-12-01T10:00:00.000Z' },
          { id: 'l5', completedAt: null },
          { id: 'l6', completedAt: null },
        ],
      },
      {
        id: 's3',
        title: 'Section s3',
        lessons: [
          { id: 'l7', completedAt: null },
          { id: 'l8', completedAt: null },
          { id: 'l9', completedAt: null },
        ],
      },
    ],
    certificate: null,
  }),
};
