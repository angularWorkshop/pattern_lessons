export type Channel = 'in-app' | 'email';

// Something that happened on the platform and should reach the student.
export interface PlatformEvent {
  type: string;
  studentName: string;
  subject: string;
  dueAt?: string;
}

export interface Notification {
  channel: Channel;
  title: string;
  body: string;
  sentAt: string;
}

// How one event type turns into a notification.
export interface NotificationRule {
  channel: Channel;
  title: string;
  body: (event: PlatformEvent, now: Date) => string;
}

export type NotificationRules = Record<string, NotificationRule>;

export type Smell = 'duplicated-condition' | 'mixed-roles' | 'hard-dependency';
