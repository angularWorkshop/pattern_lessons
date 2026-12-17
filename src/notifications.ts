import type { Course, DeliveryChannel, EmailTransport, Exercise, PushTransport, Recipient } from './delivery';

export interface DeadlineReminder {
  send(to: Recipient, exercise: Exercise, hoursLeft: number): Promise<boolean>;
}

export interface CertificateNotice {
  send(to: Recipient, course: Course): Promise<boolean>;
}

// TODO: a notification decides what to say and hands a Message to whatever channel it was given.
export function createDeadlineReminder(channel: DeliveryChannel): DeadlineReminder {
  throw new Error('Not implemented: createDeadlineReminder');
}

export function createCertificateNotice(channel: DeliveryChannel): CertificateNotice {
  throw new Error('Not implemented: createCertificateNotice');
}

// The old code: one class for every notification and every channel.
// Its texts are what students get today. Delete these classes when the new code works.

export class EmailDeadlineReminder {
  constructor(private readonly transport: EmailTransport) {}

  async send(to: Recipient, exercise: Exercise, hoursLeft: number): Promise<boolean> {
    const title = `Deadline in ${hoursLeft} h: ${exercise.title}`;
    await this.transport.send({
      to: to.email,
      subject: hoursLeft <= 24 ? `[Urgent] ${title}` : title,
      text: `Hi ${to.name},\n\nSubmit "${exercise.title}" before the deadline.\n\nOpen: /exercises/${exercise.id}`,
    });
    return true;
  }
}

export class PushDeadlineReminder {
  constructor(private readonly transport: PushTransport) {}

  async send(to: Recipient, exercise: Exercise, hoursLeft: number): Promise<boolean> {
    if (to.deviceId === null) return false;
    let title = `Deadline in ${hoursLeft} h: ${exercise.title}`;
    if (title.length > 40) title = `${title.slice(0, 39)}…`;
    await this.transport.push(to.deviceId, title, `Submit "${exercise.title}" before the deadline.`);
    return true;
  }
}

export class EmailCertificateNotice {
  constructor(private readonly transport: EmailTransport) {}

  async send(to: Recipient, course: Course): Promise<boolean> {
    await this.transport.send({
      to: to.email,
      subject: `Certificate ready: ${course.title}`,
      text: `Hi ${to.name},\n\nYou finished ${course.title}. Your certificate is ready to download.\n\nOpen: /certificates/${course.slug}`,
    });
    return true;
  }
}

export class PushCertificateNotice {
  constructor(private readonly transport: PushTransport) {}

  async send(to: Recipient, course: Course): Promise<boolean> {
    if (to.deviceId === null) return false;
    let title = `Certificate ready: ${course.title}`;
    if (title.length > 40) title = `${title.slice(0, 39)}…`;
    await this.transport.push(to.deviceId, title, `You finished ${course.title}. Your certificate is ready to download.`);
    return true;
  }
}
