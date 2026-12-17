import type { Clock, Deadline, HttpClient, ServiceDeps } from '../../src/deps.js';
import { createReminderService, type ReminderService } from '../../src/reminders.js';
import { createStreakService, type StreakService } from '../../src/streak.js';

// The tests create the services with their dependencies: createX({ clock, http }).
const streakService: (deps: ServiceDeps) => StreakService = createStreakService;
const reminderService: (deps: ServiceDeps) => ReminderService = createReminderService;

const fixedClock = (iso: string): Clock => ({ now: () => new Date(iso) });

const fakeHttp = (answers: Record<string, unknown> = {}) => ({
  get: vi.fn(async (url: string) => {
    if (!(url in answers)) throw new Error(`Unexpected GET ${url}`);
    return answers[url];
  }) as HttpClient['get'] & ReturnType<typeof vi.fn>,
  post: vi.fn<HttpClient['post']>(async () => undefined),
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('streak service', () => {
  it('recordVisit posts the visit once with the time from the clock', async () => {
    const http = fakeHttp();
    const service = streakService({ clock: fixedClock('2026-03-10T09:30:00.000Z'), http });

    await service.recordVisit('u1');

    expect(http.post).toHaveBeenCalledTimes(1);
    expect(http.post).toHaveBeenCalledWith('/users/u1/visits', { at: '2026-03-10T09:30:00.000Z' });
  });

  it('counts consecutive days that end today', async () => {
    const http = fakeHttp({
      '/users/u1/visits': ['2026-03-10T08:00:00Z', '2026-03-09T22:00:00Z', '2026-03-08T07:00:00Z', '2026-03-06T10:00:00Z'],
    });
    const service = streakService({ clock: fixedClock('2026-03-10T12:00:00Z'), http });

    expect(await service.currentStreak('u1')).toBe(3);
    expect(http.get).toHaveBeenCalledWith('/users/u1/visits');
  });

  it('a streak still counts until yesterday if there is no visit today yet', async () => {
    const http = fakeHttp({ '/users/u1/visits': ['2026-03-09T08:00:00Z', '2026-03-08T08:00:00Z', '2026-03-08T19:00:00Z'] });

    expect(await streakService({ clock: fixedClock('2026-03-10T06:00:00Z'), http }).currentStreak('u1')).toBe(2);
  });

  it('a gap of a day ends the streak, no visits is zero', async () => {
    const gap = fakeHttp({ '/users/u1/visits': ['2026-03-08T08:00:00Z', '2026-03-07T08:00:00Z'] });
    const none = fakeHttp({ '/users/u1/visits': [] });
    const clock = fixedClock('2026-03-10T06:00:00Z');

    expect(await streakService({ clock, http: gap }).currentStreak('u1')).toBe(0);
    expect(await streakService({ clock, http: none }).currentStreak('u1')).toBe(0);
  });

  it('isDeadlineMissed compares the deadline with the clock', () => {
    const service = streakService({ clock: fixedClock('2026-03-10T12:00:00Z'), http: fakeHttp() });

    expect(service.isDeadlineMissed('2026-03-10T11:59:59Z')).toBe(true);
    expect(service.isDeadlineMissed('2026-03-10T12:00:01Z')).toBe(false);
  });

  it('reads the clock on every call, not once when the service is created', () => {
    let current = '2026-03-10T10:00:00Z';
    const service = streakService({ clock: { now: () => new Date(current) }, http: fakeHttp() });

    expect(service.isDeadlineMissed('2026-03-10T11:00:00Z')).toBe(false);
    current = '2026-03-10T12:00:00Z';
    expect(service.isDeadlineMissed('2026-03-10T11:00:00Z')).toBe(true);
  });

  it('uses neither the global fetch nor the system time', async () => {
    const globalFetch = vi.fn();
    vi.stubGlobal('fetch', globalFetch);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2031-01-01T00:00:00Z'));
    const http = fakeHttp({ '/users/u1/visits': ['2026-03-10T08:00:00Z'] });
    const service = streakService({ clock: fixedClock('2026-03-10T12:00:00Z'), http });

    await service.recordVisit('u1');
    expect(await service.currentStreak('u1')).toBe(1);
    expect(service.isDeadlineMissed('2026-03-11T00:00:00Z')).toBe(false);
    expect(globalFetch).not.toHaveBeenCalled();
  });
});

describe('reminder service', () => {
  const deadlines: Deadline[] = [
    { lessonTitle: 'Generics', dueAt: '2026-03-11T08:00:00Z' },
    { lessonTitle: 'Closures', dueAt: '2026-03-10T13:30:00Z' },
    { lessonTitle: 'Modules', dueAt: '2026-03-10T11:00:00Z' },
    { lessonTitle: 'Decorators', dueAt: '2026-03-12T09:00:00Z' },
  ];

  it('lists deadlines within the next 24 hours, nearest first, hours rounded up', async () => {
    const http = fakeHttp({ '/users/u1/deadlines': deadlines });
    const service = reminderService({ clock: fixedClock('2026-03-10T12:00:00Z'), http });

    expect(await service.pendingReminders('u1')).toEqual(['Closures is due in 2 h', 'Generics is due in 20 h']);
    expect(http.get).toHaveBeenCalledTimes(1);
    expect(http.get).toHaveBeenCalledWith('/users/u1/deadlines');
  });

  it('the same deadlines give other reminders at another time', async () => {
    const http = fakeHttp({ '/users/u1/deadlines': deadlines });
    const service = reminderService({ clock: fixedClock('2026-03-11T10:00:00Z'), http });

    expect(await service.pendingReminders('u1')).toEqual(['Decorators is due in 23 h']);
  });

  it('passes an error from the http client through', async () => {
    const http = fakeHttp();
    http.get.mockRejectedValueOnce(new Error('GET /users/u1/deadlines failed: 500'));
    const service = reminderService({ clock: fixedClock('2026-03-10T12:00:00Z'), http });

    await expect(service.pendingReminders('u1')).rejects.toThrow('GET /users/u1/deadlines failed: 500');
  });

  it('two services with different clocks do not affect each other', async () => {
    const http = fakeHttp({ '/users/u1/deadlines': deadlines });
    const morning = reminderService({ clock: fixedClock('2026-03-10T10:30:00Z'), http });
    const evening = reminderService({ clock: fixedClock('2026-03-10T20:00:00Z'), http });

    expect(await morning.pendingReminders('u1')).toEqual([
      'Modules is due in 1 h',
      'Closures is due in 3 h',
      'Generics is due in 22 h',
    ]);
    expect(await evening.pendingReminders('u1')).toEqual(['Generics is due in 12 h']);
  });
});
