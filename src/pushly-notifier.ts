import type { Notification, Notifier } from './types';
import { PUSHLY_HEADLINE_LIMIT, type PushlyClient } from './vendor/pushly';

function fitHeadline(subject: string): string {
  if (subject.length <= PUSHLY_HEADLINE_LIMIT) return subject;
  return `${subject.slice(0, PUSHLY_HEADLINE_LIMIT - 1)}…`;
}

export function createPushlyNotifier(client: PushlyClient): Notifier {
  return {
    async send(notification: Notification): Promise<void> {
      const result = await client.dispatch({
        recipient: { id: notification.userId },
        headline: fitHeadline(notification.subject),
        text: notification.body,
        priority: notification.urgent ? 'high' : 'normal',
      });
      if (!result.delivered) {
        throw new Error(`Pushly did not deliver the message: ${result.reason ?? 'unknown reason'}`);
      }
    },
  };
}
