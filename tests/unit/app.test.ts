import { createApp } from '../../src/app.js';
import { readConfig, type AppConfig } from '../../src/config.js';
import type { HttpClient } from '../../src/infrastructure.js';

const courses = [
  { id: 'ts', title: 'TypeScript' },
  { id: 'vue', title: 'Vue' },
];

const fakeHttp = () => ({
  get: vi.fn(async () => courses) as unknown as HttpClient['get'] & ReturnType<typeof vi.fn>,
  post: vi.fn<HttpClient['post']>(async () => undefined),
});

const config = (adapters: AppConfig['adapters'] = {}): AppConfig => ({
  apiUrl: 'https://api.example.com',
  logPrefix: '[edutec]',
  adapters,
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('createApp', () => {
  it('wires the catalog to the http adapter from the config', async () => {
    const http = fakeHttp();
    const app = createApp(config({ http, logger: { info: vi.fn() } }));

    expect(await app.catalog.list()).toEqual(courses);
    expect(http.get).toHaveBeenCalledWith('/courses');
  });

  it('wires enrollment to the http and clock adapters', async () => {
    const http = fakeHttp();
    const app = createApp(
      config({ http, clock: { now: () => new Date('2026-03-10T09:00:00Z') }, logger: { info: vi.fn() } }),
    );

    await app.enrollment.enroll('vue');

    expect(http.post).toHaveBeenCalledTimes(1);
    expect(http.post).toHaveBeenCalledWith('/enrollments', { courseId: 'vue', at: '2026-03-10T09:00:00.000Z' });
  });

  it('enrollment uses the same catalog as the app, so the list is loaded once', async () => {
    const http = fakeHttp();
    const app = createApp(config({ http, logger: { info: vi.fn() } }));

    await app.catalog.list();
    await app.enrollment.enroll('ts');
    await app.enrollment.enroll('vue');

    expect(http.get).toHaveBeenCalledTimes(1);
  });

  it('creating the app makes no requests', () => {
    const http = fakeHttp();

    createApp(config({ http, logger: { info: vi.fn() } }));

    expect(http.get).not.toHaveBeenCalled();
    expect(http.post).not.toHaveBeenCalled();
  });

  it('logs through the logger adapter', async () => {
    const info = vi.fn();
    const app = createApp(config({ http: fakeHttp(), logger: { info } }));

    await app.catalog.list();

    expect(info).toHaveBeenCalledWith('Loaded 2 courses');
  });

  it('without adapters it creates the real http client on the api url', async () => {
    const globalFetch = vi.fn(async () => new Response(JSON.stringify(courses), { status: 200 }));
    vi.stubGlobal('fetch', globalFetch);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);

    const app = createApp({ apiUrl: 'https://api.example.com', logPrefix: '[edutec]' });

    expect(await app.catalog.list()).toEqual(courses);
    expect(globalFetch).toHaveBeenCalledWith('https://api.example.com/courses');
  });

  it('without a logger adapter it logs to the console with the prefix from the config', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const app = createApp({ apiUrl: 'https://api.example.com', logPrefix: '[school]', adapters: { http: fakeHttp() } });

    await app.catalog.list();

    expect(info).toHaveBeenCalledWith('[school] Loaded 2 courses');
  });

  it('without a clock adapter it uses the system time', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-05T10:00:00Z'));
    const http = fakeHttp();
    const app = createApp(config({ http, logger: { info: vi.fn() } }));

    await app.enrollment.enroll('ts');

    expect(http.post).toHaveBeenCalledWith('/enrollments', { courseId: 'ts', at: '2027-01-05T10:00:00.000Z' });
  });

  it('two apps share nothing', async () => {
    const first = fakeHttp();
    const second = fakeHttp();
    const logger = { info: vi.fn() };

    await createApp(config({ http: first, logger })).catalog.list();
    await createApp(config({ http: second, logger })).catalog.list();

    expect(first.get).toHaveBeenCalledTimes(1);
    expect(second.get).toHaveBeenCalledTimes(1);
  });
});

describe('readConfig', () => {
  it('reads the api url without a trailing slash and the default log prefix', () => {
    expect(readConfig({ API_URL: 'https://api.example.com/' })).toEqual({
      apiUrl: 'https://api.example.com',
      logPrefix: '[edutec]',
    });
  });

  it('takes LOG_PREFIX when it is set', () => {
    expect(readConfig({ API_URL: 'https://api.example.com', LOG_PREFIX: '[school]' }).logPrefix).toBe('[school]');
  });

  it('fails without API_URL', () => {
    expect(() => readConfig({})).toThrow('API_URL is not set');
    expect(() => readConfig({ API_URL: '  ' })).toThrow('API_URL is not set');
  });
});
