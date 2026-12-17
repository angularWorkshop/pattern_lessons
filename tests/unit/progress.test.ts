import { createProgressTracker } from '../../src/progress.js';
import { createRegistry } from '../../src/registry.js';
import type { Services } from '../../src/services.js';

function fakeServices(now = 1000) {
  const info = vi.fn((_message: string) => {});
  const saveProgress = vi.fn(async (_lessonId: string, _percent: number) => {});
  const services: Services = { logger: { info }, api: { saveProgress }, clock: { now: () => now } };
  return { services, info, saveProgress };
}

function registryWith(services: Partial<Services>) {
  const registry = createRegistry<Services>();
  if (services.logger) registry.register('logger', services.logger);
  if (services.api) registry.register('api', services.api);
  if (services.clock) registry.register('clock', services.clock);
  return registry;
}

const realFetch = vi.fn(async () => {
  throw new Error('Real network is not available in tests');
});

beforeEach(() => {
  realFetch.mockClear();
  vi.stubGlobal('fetch', realFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createProgressTracker', () => {
  it('completeLesson saves 100 percent through the api from the registry and logs the time', async () => {
    const { services, info, saveProgress } = fakeServices(1000);
    await createProgressTracker(registryWith(services)).completeLesson('intro');
    expect(saveProgress).toHaveBeenCalledTimes(1);
    expect(saveProgress).toHaveBeenCalledWith('intro', 100);
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith('Lesson intro completed at 1000');
    expect(realFetch).not.toHaveBeenCalled();
  });

  it('a registry without a service is an error when the tracker is created', () => {
    const { services } = fakeServices();
    expect(() => createProgressTracker(registryWith({ api: services.api, clock: services.clock }))).toThrow(
      'Service "logger" is not registered',
    );
  });

  it('two trackers with two registries use only their own services', async () => {
    const first = fakeServices(1);
    const second = fakeServices(2);
    const trackerA = createProgressTracker(registryWith(first.services));
    const trackerB = createProgressTracker(registryWith(second.services));
    await trackerB.completeLesson('b-lesson');
    await trackerA.completeLesson('a-lesson');
    expect(first.saveProgress.mock.calls).toEqual([['a-lesson', 100]]);
    expect(second.saveProgress.mock.calls).toEqual([['b-lesson', 100]]);
    expect(second.info).toHaveBeenCalledWith('Lesson b-lesson completed at 2');
  });

  it('when saving fails the error comes through and nothing is logged', async () => {
    const { services, info, saveProgress } = fakeServices();
    saveProgress.mockRejectedValueOnce(new Error('Progress was not saved: 503'));
    await expect(createProgressTracker(registryWith(services)).completeLesson('intro')).rejects.toThrow(
      'Progress was not saved: 503',
    );
    expect(info).not.toHaveBeenCalled();
  });
});
