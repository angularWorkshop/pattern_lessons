import { smells } from '../../src/diagnosis.js';
import { buildLegacyNotification } from '../../src/legacy-notifications.js';
import { notificationRules } from '../../src/notification-rules.js';
import { buildNotification } from '../../src/notifications.js';
import type { NotificationRules, PlatformEvent } from '../../src/types.js';

const NOW = new Date('2026-03-10T09:00:00.000Z');

const lessonDone: PlatformEvent = { type: 'lesson-completed', studentName: 'Ann', subject: 'Closures' };
const courseDone: PlatformEvent = { type: 'course-completed', studentName: 'Ann', subject: 'TypeScript' };
const deadline = (dueAt: string): PlatformEvent => ({
  type: 'deadline-soon',
  studentName: 'Ann',
  subject: 'Final project',
  dueAt,
});

// The old module reads the system clock, so the test stops the clock at NOW for it.
const legacyAt = (event: PlatformEvent) => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  try {
    return buildLegacyNotification(event);
  } finally {
    vi.useRealTimers();
  }
};

afterEach(() => {
  vi.useRealTimers();
});

describe('diagnosis', () => {
  it('names exactly the smells of the old module', () => {
    expect([...smells].sort()).toEqual(['duplicated-condition', 'hard-dependency']);
  });
});

describe('notificationRules', () => {
  it('has one rule for each event type of the old module', () => {
    expect(Object.keys(notificationRules).sort()).toEqual(['course-completed', 'deadline-soon', 'lesson-completed']);
  });
});

describe('buildNotification', () => {
  it('builds the lesson-completed notification exactly like the old module', () => {
    expect(buildNotification(lessonDone, NOW)).toEqual({
      channel: 'in-app',
      title: 'Lesson completed',
      body: 'Ann, you finished "Closures".',
      sentAt: '2026-03-10T09:00:00.000Z',
    });
    expect(buildNotification(lessonDone, NOW)).toEqual(legacyAt(lessonDone));
  });

  it('builds the course-completed notification exactly like the old module', () => {
    expect(buildNotification(courseDone, NOW)).toEqual(legacyAt(courseDone));
    expect(buildNotification(courseDone, NOW).channel).toBe('email');
  });

  it('counts days left like the old module, including partial days and today', () => {
    for (const dueAt of ['2026-03-13T09:00:00.000Z', '2026-03-11T08:00:00.000Z', '2026-03-10T08:00:00.000Z']) {
      expect(buildNotification(deadline(dueAt), NOW)).toEqual(legacyAt(deadline(dueAt)));
    }
    expect(buildNotification(deadline('2026-03-13T09:00:00.000Z'), NOW).body).toBe(
      'Ann, "Final project" is due in 3 day(s).',
    );
    expect(buildNotification(deadline('2026-03-10T08:00:00.000Z'), NOW).body).toBe('Ann, "Final project" is due today.');
  });

  it('takes sentAt from the now argument, not from the system clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-01-01T00:00:00.000Z'));

    expect(buildNotification(lessonDone, NOW).sentAt).toBe('2026-03-10T09:00:00.000Z');
    expect(buildNotification(lessonDone, new Date('2026-03-11T10:30:00.000Z')).sentAt).toBe('2026-03-11T10:30:00.000Z');
  });

  it('counts the deadline from the now argument, not from the system clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-01-01T00:00:00.000Z'));

    expect(buildNotification(deadline('2026-03-12T09:00:00.000Z'), NOW).body).toBe(
      'Ann, "Final project" is due in 2 day(s).',
    );
  });

  it('throws for an unknown event type', () => {
    expect(() => buildNotification({ type: 'quiz-failed', studentName: 'Ann', subject: 'Quiz 1' }, NOW)).toThrow(
      'Unknown event type: quiz-failed',
    );
  });

  it('throws when deadline-soon has no dueAt', () => {
    expect(() => buildNotification({ type: 'deadline-soon', studentName: 'Ann', subject: 'Final project' }, NOW)).toThrow(
      'deadline-soon needs dueAt',
    );
  });

  it('a new event type is one more entry in the rules table', () => {
    const rules: NotificationRules = {
      ...notificationRules,
      'certificate-issued': {
        channel: 'email',
        title: 'Certificate issued',
        body: (event) => `${event.studentName}, your certificate for "${event.subject}" is ready.`,
      },
    };

    expect(buildNotification({ type: 'certificate-issued', studentName: 'Ann', subject: 'TypeScript' }, NOW, rules)).toEqual({
      channel: 'email',
      title: 'Certificate issued',
      body: 'Ann, your certificate for "TypeScript" is ready.',
      sentAt: '2026-03-10T09:00:00.000Z',
    });
    expect(buildNotification(lessonDone, NOW, rules)).toEqual(buildNotification(lessonDone, NOW));
    expect(Object.keys(notificationRules)).toHaveLength(3);
  });

  it('uses only the rules table it was given', () => {
    const rules: NotificationRules = {
      'lesson-completed': { channel: 'email', title: 'Well done', body: () => 'Short text' },
    };

    expect(buildNotification(lessonDone, NOW, rules)).toEqual({
      channel: 'email',
      title: 'Well done',
      body: 'Short text',
      sentAt: '2026-03-10T09:00:00.000Z',
    });
    expect(() => buildNotification(courseDone, NOW, rules)).toThrow('Unknown event type: course-completed');
  });

  it('passes the event and now to the rule body once', () => {
    const body = vi.fn(() => 'Hello');
    const rules: NotificationRules = { 'lesson-completed': { channel: 'in-app', title: 'Hi', body } };

    buildNotification(lessonDone, NOW, rules);

    expect(body).toHaveBeenCalledTimes(1);
    expect(body).toHaveBeenCalledWith(lessonDone, NOW);
  });
});
