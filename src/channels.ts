import type { DeliveryChannel, EmailTransport, PushTransport } from './delivery';

const PUSH_TITLE_LIMIT = 40;

export function createEmailChannel(transport: EmailTransport): DeliveryChannel {
  return {
    async deliver(to, message) {
      await transport.send({
        to: to.email,
        subject: message.urgent ? `[Urgent] ${message.title}` : message.title,
        text: `Hi ${to.name},\n\n${message.body}\n\nOpen: ${message.link}`,
      });
      return true;
    },
  };
}

export function createPushChannel(transport: PushTransport): DeliveryChannel {
  return {
    async deliver(to, message) {
      if (to.deviceId === null) return false;
      const title =
        message.title.length > PUSH_TITLE_LIMIT ? `${message.title.slice(0, PUSH_TITLE_LIMIT - 1)}…` : message.title;
      await transport.push(to.deviceId, title, message.body);
      return true;
    },
  };
}
