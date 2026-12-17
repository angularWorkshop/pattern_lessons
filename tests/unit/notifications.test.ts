import { describe, expect, it, vi } from 'vitest';
import { createEmailChannel, createPushChannel } from '../../src/channels';
import type { DeliveryChannel, Message, Recipient } from '../../src/delivery';
import { createCertificateNotice, createDeadlineReminder } from '../../src/notifications';

const anna: Recipient = { name: 'Anna', email: 'anna@example.com', deviceId: 'device-1' };
const proxy = { id: 'proxy-lazy', title: 'Lazy proxy' };
const patterns = { slug: 'patterns', title: 'Design Patterns' };

function fakeChannel(result = true) {
  return { deliver: vi.fn(async (_to: Recipient, _message: Message) => result) };
}

describe('createDeadlineReminder', () => {
  it('hands the channel one message with the exercise title and link', async () => {
    const channel = fakeChannel();

    await createDeadlineReminder(channel).send(anna, proxy, 30);

    expect(channel.deliver).toHaveBeenCalledTimes(1);
    expect(channel.deliver).toHaveBeenCalledWith(anna, {
      title: 'Deadline in 30 h: Lazy proxy',
      body: 'Submit "Lazy proxy" before the deadline.',
      link: '/exercises/proxy-lazy',
      urgent: false,
    });
  });

  it('is urgent at 24 hours or less', async () => {
    const channel = fakeChannel();
    const reminder = createDeadlineReminder(channel);

    await reminder.send(anna, proxy, 25);
    await reminder.send(anna, proxy, 24);
    await reminder.send(anna, proxy, 2);

    expect(channel.deliver.mock.calls.map(([, message]) => message.urgent)).toEqual([false, true, true]);
  });

  it('returns what the channel returned', async () => {
    expect(await createDeadlineReminder(fakeChannel(false)).send(anna, proxy, 5)).toBe(false);
    expect(await createDeadlineReminder(fakeChannel(true)).send(anna, proxy, 5)).toBe(true);
  });
});

describe('createCertificateNotice', () => {
  it('hands the channel a message that is never urgent', async () => {
    const channel = fakeChannel(false);

    const delivered = await createCertificateNotice(channel).send(anna, patterns);

    expect(delivered).toBe(false);
    expect(channel.deliver).toHaveBeenCalledWith(anna, {
      title: 'Certificate ready: Design Patterns',
      body: 'You finished Design Patterns. Your certificate is ready to download.',
      link: '/certificates/patterns',
      urgent: false,
    });
  });
});

describe('notifications and channels combine freely', () => {
  it('a new channel works with both notifications without changing them', async () => {
    const sent: string[] = [];
    const sms: DeliveryChannel = {
      deliver: async (to, message) => {
        sent.push(`${to.name}: ${message.title} ${message.link}`);
        return true;
      },
    };

    await createDeadlineReminder(sms).send(anna, proxy, 3);
    await createCertificateNotice(sms).send(anna, patterns);

    expect(sent).toEqual([
      'Anna: Deadline in 3 h: Lazy proxy /exercises/proxy-lazy',
      'Anna: Certificate ready: Design Patterns /certificates/patterns',
    ]);
  });

  it('the same reminder goes out by email and by push', async () => {
    const email = { send: vi.fn(async (_email: { to: string; subject: string; text: string }) => {}) };
    const push = { push: vi.fn(async (_deviceId: string, _title: string, _text: string) => {}) };
    const longTitle = { id: 'composite-menu', title: 'Composite for a nested navigation menu' };

    await createDeadlineReminder(createEmailChannel(email)).send(anna, longTitle, 12);
    await createDeadlineReminder(createPushChannel(push)).send(anna, longTitle, 12);

    expect(email.send).toHaveBeenCalledWith({
      to: 'anna@example.com',
      subject: '[Urgent] Deadline in 12 h: Composite for a nested navigation menu',
      text: 'Hi Anna,\n\nSubmit "Composite for a nested navigation menu" before the deadline.\n\nOpen: /exercises/composite-menu',
    });
    expect(push.push).toHaveBeenCalledWith(
      'device-1',
      'Deadline in 12 h: Composite for a neste…',
      'Submit "Composite for a nested navigation menu" before the deadline.',
    );
  });
});
