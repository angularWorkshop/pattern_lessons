import { notificationRules } from './notification-rules.js';
import type { Notification, NotificationRules, PlatformEvent } from './types.js';

// TODO: build the notification from the rules table, with no branch per event type.
// The current time comes from `now`, never from the system clock.
export function buildNotification(
  event: PlatformEvent,
  now: Date,
  rules: NotificationRules = notificationRules,
): Notification {
  throw new Error('Not implemented: buildNotification');
}
