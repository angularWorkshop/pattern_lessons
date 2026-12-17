import type { DigestInput } from '../../src/digest';
import { createDigestRouter } from '../../src/digest/router';

const input = (fields: Partial<DigestInput>): DigestInput => ({
  learnerName: 'Sam',
  locale: 'en',
  plan: 'pro',
  streakDays: 0,
  courses: [],
  ...fields,
});

describe('createDigestRouter', () => {
  it('sends an input to the first matching route and does not call legacy', () => {
    const legacy = vi.fn(() => 'legacy');
    const router = createDigestRouter(
      [
        { name: 'free', matches: (i) => i.plan === 'free', format: () => 'new free' },
        { name: 'english', matches: (i) => i.locale === 'en', format: (i) => `new english for ${i.learnerName}` },
      ],
      legacy,
    );
    expect(router.format(input({}))).toBe('new english for Sam');
    expect(router.format(input({ plan: 'free' }))).toBe('new free');
    expect(router.routeFor(input({ plan: 'free' }))).toBe('free');
    expect(legacy).not.toHaveBeenCalled();
  });

  it('sends everything no route matches to legacy', () => {
    const legacy = vi.fn((i: DigestInput) => `legacy for ${i.locale}`);
    const router = createDigestRouter([{ name: 'english', matches: (i) => i.locale === 'en', format: () => 'new' }], legacy);
    expect(router.format(input({ locale: 'ru' }))).toBe('legacy for ru');
    expect(router.routeFor(input({ locale: 'ru' }))).toBe('legacy');
    expect(legacy).toHaveBeenCalledTimes(1);
  });

  it('with no routes everything stays on legacy', () => {
    const router = createDigestRouter([], () => 'legacy');
    expect(router.format(input({}))).toBe('legacy');
    expect(router.routeFor(input({}))).toBe('legacy');
  });

  it('a route is chosen per call, so switching it off is one line in the list', () => {
    const routes = [{ name: 'english', matches: (i: DigestInput) => i.locale === 'en', format: () => 'new' }];
    const router = createDigestRouter(routes, () => 'legacy');
    expect(router.format(input({}))).toBe('new');
    routes.pop();
    expect(router.format(input({}))).toBe('legacy');
  });
});
