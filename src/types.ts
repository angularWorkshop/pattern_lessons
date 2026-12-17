export interface Subscription {
  id: string;
  userId: string;
  plan: string;
  basePrice: number;
  renewsAt: string;
}

export interface Notification {
  userId: string;
  subject: string;
  body: string;
  urgent: boolean;
}

export interface Notifier {
  send(notification: Notification): Promise<void>;
}
