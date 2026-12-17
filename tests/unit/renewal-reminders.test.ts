import { decisions } from '../../src/decisions';
import { sendRenewalReminders } from '../../src/renewal-reminders';
import type { Notifier, Subscription } from '../../src/types';

const subscriptions: Subscription[] = [
  { id: 's-1', userId: 'u-1', plan: 'yearly', basePrice: 990, renewsAt: '2027-01-10' },
  { id: 's-2', userId: 'u-2', plan: 'student', basePrice: 990, renewsAt: '2027-01-07' },
  { id: 's-3', userId: 'u-3', plan: 'monthly', basePrice: 990, renewsAt: '2027-01-11' },
  { id: 's-4', userId: 'u-4', plan: 'monthly', basePrice: 990, renewsAt: '2027-01-06' },
];

describe('sendRenewalReminders with the three changes', () => {
  it('reminds only subscriptions renewing within three days, with the discounted price', async () => {
    const send = vi.fn<Notifier['send']>(async () => {});
    const reminded = await sendRenewalReminders(subscriptions, { send }, new Date('2027-01-07T18:00:00Z'));
    expect(reminded).toEqual(['s-1', 's-2']);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenNthCalledWith(1, {
      userId: 'u-1',
      subject: 'Your subscription renews in 3 days',
      body: 'Next payment: 792 RUB',
      urgent: false,
    });
    expect(send).toHaveBeenNthCalledWith(2, {
      userId: 'u-2',
      subject: 'Your subscription renews today',
      body: 'Next payment: 495 RUB',
      urgent: true,
    });
  });

  it('records which tool each change needed', () => {
    expect(decisions).toEqual({
      pushlyProvider: 'adapter',
      studentDiscount: 'strategy',
      renewalDate: 'parameter',
    });
  });
});
