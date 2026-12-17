import { describe, expect, it, vi } from 'vitest';
import * as publicApi from '../../src/index';
import { createWidgetSdk, type WidgetEvent } from '../../src/index';
import { v1Course, v2Course } from './fixtures';

function deps() {
  let time = 0;
  const http = vi.fn(async (url: string): Promise<unknown> => {
    time += 120;
    if (url === 'https://api.example.com/api/v1/courses/42') return v1Course;
    if (url === 'https://api.example.com/v2/courses/vue-basics?include=lessons') return { data: v2Course };
    throw new Error(`404: ${url}`);
  });
  return { http, now: () => time };
}

const v1 = { api: 'v1', baseUrl: 'https://api.example.com' };

describe('the widget SDK public API', () => {
  it('the package exposes only createWidgetSdk', () => {
    expect(Object.keys(publicApi)).toEqual(['createWidgetSdk']);
  });

  it('renders a course in the compact layout by default with one request', async () => {
    const d = deps();

    const lines = await createWidgetSdk(v1, d).render('42');

    expect(lines).toEqual(['Design Patterns', '94 lessons, 12 h 30 min', '49.00 EUR']);
    expect(d.http).toHaveBeenCalledTimes(1);
    expect(d.http).toHaveBeenCalledWith('https://api.example.com/api/v1/courses/42');
  });

  it('takes the layout and the API version from the options', async () => {
    const sdk = createWidgetSdk({ api: 'v2', baseUrl: 'https://api.example.com', layout: 'full' }, deps());

    expect(await sdk.render('vue-basics')).toEqual(['Vue Basics', '3 lessons, 46 min', 'Free', 'Level: Beginner']);
  });

  it('rejects wrong options when it is created, before any request', () => {
    const d = deps();

    expect(() => createWidgetSdk({ ...v1, api: 'v3' }, d)).toThrow('Unsupported API version: v3');
    expect(() => createWidgetSdk({ ...v1, layout: 'wide' }, d)).toThrow('Unknown layout: wide');
    expect(d.http).not.toHaveBeenCalled();
  });

  it('shows a placeholder instead of failing when a course cannot be loaded', async () => {
    const sdk = createWidgetSdk(v1, deps());

    await expect(sdk.render('7')).resolves.toEqual(['Course is unavailable']);
    expect(await sdk.render('42')).toHaveLength(3);
  });

  it('reports loading to onEvent', async () => {
    const events: WidgetEvent[] = [];
    const sdk = createWidgetSdk({ ...v1, onEvent: (e) => events.push(e) }, deps());

    await sdk.render('42');
    await sdk.render('7');

    expect(events).toEqual([
      { type: 'load-start', courseId: '42' },
      { type: 'load-success', courseId: '42', ms: 120 },
      { type: 'load-start', courseId: '7' },
      { type: 'load-error', courseId: '7', message: '404: https://api.example.com/api/v1/courses/7' },
    ]);
  });

  it('switches the layout for the next renders, and keeps the old one after a wrong name', async () => {
    const sdk = createWidgetSdk(v1, deps());

    sdk.setLayout('full');
    expect(await sdk.render('42')).toHaveLength(4);

    expect(() => sdk.setLayout('wide')).toThrow('Unknown layout: wide');
    expect(await sdk.render('42')).toHaveLength(4);

    sdk.setLayout('compact');
    expect(await sdk.render('42')).toHaveLength(3);
  });

  it('two widgets on one page have their own layouts', async () => {
    const first = createWidgetSdk(v1, deps());
    const second = createWidgetSdk(v1, deps());

    first.setLayout('full');

    expect(await first.render('42')).toHaveLength(4);
    expect(await second.render('42')).toHaveLength(3);
  });
});
