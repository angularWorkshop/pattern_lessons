import { createApp, createDefaultServices } from '../../src/main.js';
import type { Services } from '../../src/services.js';
import { consoleLogger, httpProgressApi, systemClock } from '../../src/singletons.js';

function fakeServices(): Services {
  return {
    logger: { info: vi.fn() },
    api: { saveProgress: vi.fn(async () => {}) },
    clock: { now: () => 42 },
  };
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

describe('composition root', () => {
  it('createDefaultServices returns the real logger, api and clock', () => {
    expect(createDefaultServices()).toEqual({ logger: consoleLogger, api: httpProgressApi, clock: systemClock });
    expect(createDefaultServices().api).toBe(httpProgressApi);
  });

  it('createApp registers every given service in its registry', () => {
    const services = fakeServices();
    const app = createApp(services);
    expect(app.registry.get('logger')).toBe(services.logger);
    expect(app.registry.get('api')).toBe(services.api);
    expect(app.registry.get('clock')).toBe(services.clock);
  });

  it('the progress tracker of the app works with the given services', async () => {
    const services = fakeServices();
    await createApp(services).progress.completeLesson('strategy');
    expect(services.api.saveProgress).toHaveBeenCalledWith('strategy', 100);
    expect(services.logger.info).toHaveBeenCalledWith('Lesson strategy completed at 42');
    expect(realFetch).not.toHaveBeenCalled();
  });

  it('createApp without arguments uses the real services and sends nothing while starting', () => {
    const app = createApp();
    expect(app.registry.get('api')).toBe(httpProgressApi);
    expect(app.registry.get('logger')).toBe(consoleLogger);
    expect(realFetch).not.toHaveBeenCalled();
  });

  it('two apps have two registries', () => {
    const a = createApp(fakeServices());
    const b = createApp(fakeServices());
    expect(a.registry).not.toBe(b.registry);
    expect(a.registry.get('api')).not.toBe(b.registry.get('api'));
  });
});
