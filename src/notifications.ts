import { notificationRules } from './notification-rules.js';
import type { Notification, NotificationRules, PlatformEvent } from './types.js';

export function buildNotification(
  event: PlatformEvent,
  now: Date,
  rules: NotificationRules = notificationRules,
): Notification {
  const rule = rules[event.type];
  if (!rule) throw new Error(`Unknown event type: ${event.type}`);
  return {
    channel: rule.channel,
    title: rule.title,
    body: rule.body(event, now),
    sentAt: now.toISOString(),
  };
}
