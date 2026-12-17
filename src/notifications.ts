import type { Course, DeliveryChannel, Exercise, Recipient } from './delivery';

export interface DeadlineReminder {
  send(to: Recipient, exercise: Exercise, hoursLeft: number): Promise<boolean>;
}

export interface CertificateNotice {
  send(to: Recipient, course: Course): Promise<boolean>;
}

export function createDeadlineReminder(channel: DeliveryChannel): DeadlineReminder {
  return {
    send(to, exercise, hoursLeft) {
      return channel.deliver(to, {
        title: `Deadline in ${hoursLeft} h: ${exercise.title}`,
        body: `Submit "${exercise.title}" before the deadline.`,
        link: `/exercises/${exercise.id}`,
        urgent: hoursLeft <= 24,
      });
    },
  };
}

export function createCertificateNotice(channel: DeliveryChannel): CertificateNotice {
  return {
    send(to, course) {
      return channel.deliver(to, {
        title: `Certificate ready: ${course.title}`,
        body: `You finished ${course.title}. Your certificate is ready to download.`,
        link: `/certificates/${course.slug}`,
        urgent: false,
      });
    },
  };
}
