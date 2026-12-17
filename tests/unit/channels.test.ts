import { describe, expect, it, vi } from 'vitest';
import { createEmailChannel, createPushChannel } from '../../src/channels';
import type { Message, Recipient } from '../../src/delivery';

const anna: Recipient = { name: 'Anna', email: 'anna@example.com', deviceId: 'device-1' };
const message: Message = {
  title: 'Certificate ready: Patterns',
  body: 'You finished Patterns.',
  link: '/certificates/patterns',
  urgent: false,
};

function emailTransport() {
  return { send: vi.fn(async (_email: { to: string; subject: string; text: string }) => {}) };
}

function pushTransport() {
  return { push: vi.fn(async (_deviceId: string, _title: string, _text: string) => {}) };
}

describe('createEmailChannel', () => {
  it('sends one email with a greeting, the body and the link', async () => {
    const transport = emailTransport();

    const delivered = await createEmailChannel(transport).deliver(anna, message);

    expect(delivered).toBe(true);
    expect(transport.send).toHaveBeenCalledTimes(1);
    expect(transport.send).toHaveBeenCalledWith({
      to: 'anna@example.com',
      subject: 'Certificate ready: Patterns',
      text: 'Hi Anna,\n\nYou finished Patterns.\n\nOpen: /certificates/patterns',
    });
  });

  it('marks the subject of an urgent message', async () => {
    const transport = emailTransport();

    await createEmailChannel(transport).deliver(anna, { ...message, title: 'Deadline in 3 h: Proxy', urgent: true });

    expect(transport.send.mock.calls[0]?.[0].subject).toBe('[Urgent] Deadline in 3 h: Proxy');
  });

  it('passes a transport error to the caller', async () => {
    const transport = emailTransport();
    transport.send.mockRejectedValueOnce(new Error('SMTP is down'));

    await expect(createEmailChannel(transport).deliver(anna, message)).rejects.toThrow('SMTP is down');
  });
});

describe('createPushChannel', () => {
  it('pushes the title and the body to the device, without the link', async () => {
    const transport = pushTransport();

    const delivered = await createPushChannel(transport).deliver(anna, { ...message, urgent: true });

    expect(delivered).toBe(true);
    expect(transport.push).toHaveBeenCalledTimes(1);
    expect(transport.push).toHaveBeenCalledWith('device-1', 'Certificate ready: Patterns', 'You finished Patterns.');
  });

  it('cuts a title longer than 40 characters to 39 and an ellipsis', async () => {
    const transport = pushTransport();
    const channel = createPushChannel(transport);
    const exactly40 = 'Deadline in 3 h: Composite navigation me';

    await channel.deliver(anna, { ...message, title: 'Deadline in 3 h: Composite navigation menu for the sidebar' });
    await channel.deliver(anna, { ...message, title: exactly40 });

    expect(transport.push.mock.calls[0]?.[1]).toBe('Deadline in 3 h: Composite navigation m…');
    expect(transport.push.mock.calls[1]?.[1]).toBe(exactly40);
  });

  it('returns false and pushes nothing when the student has no device', async () => {
    const transport = pushTransport();

    const delivered = await createPushChannel(transport).deliver({ ...anna, deviceId: null }, message);

    expect(delivered).toBe(false);
    expect(transport.push).not.toHaveBeenCalled();
  });
});
