import { createPushlyNotifier } from '../../src/pushly-notifier';
import { sendRenewalReminders } from '../../src/renewal-reminders';
import type { Notification } from '../../src/types';
import type { PushlyClient, PushlyResult } from '../../src/vendor/pushly';

function fakeClient(result: PushlyResult = { delivered: true }) {
  const dispatch = vi.fn<PushlyClient['dispatch']>(async () => result);
  const client: PushlyClient = { dispatch };
  return { client, dispatch };
}

const notification: Notification = {
  userId: 'u-7',
  subject: 'Your subscription renews in 3 days',
  body: 'Next payment: 792 RUB',
  urgent: false,
};

describe('createPushlyNotifier', () => {
  it('sends the notification in Pushly fields with normal priority', async () => {
    const { client, dispatch } = fakeClient();
    await createPushlyNotifier(client).send(notification);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({
      recipient: { id: 'u-7' },
      headline: 'Your subscription renews in 3 days',
      text: 'Next payment: 792 RUB',
      priority: 'normal',
    });
  });

  it('sends an urgent notification with high priority', async () => {
    const { client, dispatch } = fakeClient();
    await createPushlyNotifier(client).send({ ...notification, urgent: true });
    expect(dispatch.mock.calls[0]?.[0].priority).toBe('high');
  });

  it('cuts a subject longer than 40 characters to 40 with an ellipsis', async () => {
    const { client, dispatch } = fakeClient();
    const notifier = createPushlyNotifier(client);
    await notifier.send({ ...notification, subject: 'Your yearly subscription renews in 3 days' });
    await notifier.send({ ...notification, subject: 'Exactly forty characters long, no cut!!!' });
    expect(dispatch.mock.calls[0]?.[0].headline).toBe('Your yearly subscription renews in 3 da…');
    expect(dispatch.mock.calls[1]?.[0].headline).toBe('Exactly forty characters long, no cut!!!');
  });

  it('rejects with an error when Pushly does not deliver the message', async () => {
    const quota = fakeClient({ delivered: false, reason: 'quota exceeded' });
    await expect(createPushlyNotifier(quota.client).send(notification)).rejects.toThrow(
      'Pushly did not deliver the message: quota exceeded',
    );
    const silent = fakeClient({ delivered: false });
    await expect(createPushlyNotifier(silent.client).send(notification)).rejects.toThrow(
      'Pushly did not deliver the message: unknown reason',
    );
  });

  it('works in the reminder flow wherever a Notifier is expected', async () => {
    const { client, dispatch } = fakeClient();
    const reminded = await sendRenewalReminders(
      [{ id: 's-1', userId: 'u-1', plan: 'monthly', basePrice: 990, renewsAt: '2027-01-02' }],
      createPushlyNotifier(client),
      new Date('2027-01-01T09:00:00Z'),
      { monthly: (basePrice) => basePrice },
    );
    expect(reminded).toEqual(['s-1']);
    expect(dispatch).toHaveBeenCalledWith({
      recipient: { id: 'u-1' },
      headline: 'Your subscription renews tomorrow',
      text: 'Next payment: 990 RUB',
      priority: 'high',
    });
  });
});
