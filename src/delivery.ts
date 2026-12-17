export interface Recipient {
  name: string;
  email: string;
  deviceId: string | null;
}

export interface Message {
  title: string;
  body: string;
  link: string;
  urgent: boolean;
}

export interface DeliveryChannel {
  deliver(to: Recipient, message: Message): Promise<boolean>;
}

export interface EmailTransport {
  send(email: { to: string; subject: string; text: string }): Promise<void>;
}

export interface PushTransport {
  push(deviceId: string, title: string, text: string): Promise<void>;
}

export interface Exercise {
  id: string;
  title: string;
}

export interface Course {
  slug: string;
  title: string;
}
