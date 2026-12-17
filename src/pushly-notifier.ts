import type { Notification, Notifier } from './types';
import type { PushlyClient } from './vendor/pushly';

// TODO: reminders must also go out through Pushly. The reminder flow knows only Notifier,
// Pushly knows only its own message format. Make the Pushly client usable as a Notifier.
export function createPushlyNotifier(client: PushlyClient): Notifier {
  return {
    async send(notification: Notification): Promise<void> {
      throw new Error('Not implemented: createPushlyNotifier');
    },
  };
}
