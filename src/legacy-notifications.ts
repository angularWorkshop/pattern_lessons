import type { Notification, PlatformEvent } from './types.js';

const DAY = 24 * 60 * 60 * 1000;

// The old version of the module. Every new event type became one more branch here.
export function buildLegacyNotification(event: PlatformEvent): Notification {
  if (event.type === 'lesson-completed') {
    return {
      channel: 'in-app',
      title: 'Lesson completed',
      body: `${event.studentName}, you finished "${event.subject}".`,
      sentAt: new Date().toISOString(),
    };
  }
  if (event.type === 'course-completed') {
    return {
      channel: 'email',
      title: 'Course completed',
      body: `${event.studentName}, you finished the course "${event.subject}". Your certificate is ready.`,
      sentAt: new Date().toISOString(),
    };
  }
  if (event.type === 'deadline-soon') {
    if (!event.dueAt) throw new Error('deadline-soon needs dueAt');
    const days = Math.ceil((Date.parse(event.dueAt) - Date.now()) / DAY);
    return {
      channel: 'email',
      title: 'Deadline soon',
      body:
        days <= 0
          ? `${event.studentName}, "${event.subject}" is due today.`
          : `${event.studentName}, "${event.subject}" is due in ${days} day(s).`,
      sentAt: new Date().toISOString(),
    };
  }
  throw new Error(`Unknown event type: ${event.type}`);
}
