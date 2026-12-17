// Types of the Pushly push SDK. The platform does not own this API and cannot change it.

export interface PushlyMessage {
  recipient: { id: string };
  headline: string;
  text: string;
  priority: 'high' | 'normal';
}

export interface PushlyResult {
  delivered: boolean;
  reason?: string;
}

export interface PushlyClient {
  dispatch(message: PushlyMessage): Promise<PushlyResult>;
}

export const PUSHLY_HEADLINE_LIMIT = 40;
