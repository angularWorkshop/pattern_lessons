import type { DeliveryChannel, EmailTransport, PushTransport } from './delivery';

// TODO: a channel knows how to deliver any Message by email; it knows nothing about deadlines or certificates.
export function createEmailChannel(transport: EmailTransport): DeliveryChannel {
  throw new Error('Not implemented: createEmailChannel');
}

// TODO: the same for push notifications.
export function createPushChannel(transport: PushTransport): DeliveryChannel {
  throw new Error('Not implemented: createPushChannel');
}
