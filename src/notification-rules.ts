import type { NotificationRules } from './types.js';

const DAY = 24 * 60 * 60 * 1000;

export const notificationRules: NotificationRules = {
  'lesson-completed': {
    channel: 'in-app',
    title: 'Lesson completed',
    body: (event) => `${event.studentName}, you finished "${event.subject}".`,
  },
  'course-completed': {
    channel: 'email',
    title: 'Course completed',
    body: (event) => `${event.studentName}, you finished the course "${event.subject}". Your certificate is ready.`,
  },
  'deadline-soon': {
    channel: 'email',
    title: 'Deadline soon',
    body: (event, now) => {
      if (!event.dueAt) throw new Error('deadline-soon needs dueAt');
      const days = Math.ceil((Date.parse(event.dueAt) - now.getTime()) / DAY);
      return days <= 0
        ? `${event.studentName}, "${event.subject}" is due today.`
        : `${event.studentName}, "${event.subject}" is due in ${days} day(s).`;
    },
  },
};
