import { describe, expect, it, vi } from 'vitest';
import { createCourseSource } from '../../src/course-source';
import { renderLegacyWidget } from '../../src/legacy-widget';
import { createRenderer } from '../../src/renderers';
import type { CourseCard } from '../../src/widget-types';
import { v1Course, v2Course } from './fixtures';

function fakeHttp() {
  return vi.fn(async (url: string): Promise<unknown> => {
    if (url === 'https://api.example.com/api/v1/courses/42') return v1Course;
    if (url === 'https://api.example.com/v2/courses/vue-basics?include=lessons') return { data: v2Course };
    throw new Error(`404: ${url}`);
  });
}

const config = (api: string) => ({ api, baseUrl: 'https://api.example.com' });

describe('createCourseSource', () => {
  it('the v1 source requests the old URL once and returns a CourseCard', async () => {
    const http = fakeHttp();

    const card = await createCourseSource(config('v1'), http).load('42');

    expect(http).toHaveBeenCalledTimes(1);
    expect(http).toHaveBeenCalledWith('https://api.example.com/api/v1/courses/42');
    expect(card.title).toBe('Design Patterns');
  });

  it('the v2 source requests the new URL and unwraps data', async () => {
    const http = fakeHttp();

    const card = await createCourseSource(config('v2'), http).load('vue-basics');

    expect(http).toHaveBeenCalledWith('https://api.example.com/v2/courses/vue-basics?include=lessons');
    expect(card).toMatchObject({ id: 'vue-basics', lessons: 3 });
  });

  it('rejects an unknown API version at once, without requests', () => {
    const http = fakeHttp();

    expect(() => createCourseSource(config('v3'), http)).toThrow('Unsupported API version: v3');
    expect(http).not.toHaveBeenCalled();
  });

  it('a request error comes through unchanged', async () => {
    await expect(createCourseSource(config('v1'), fakeHttp()).load('7')).rejects.toThrow(
      '404: https://api.example.com/api/v1/courses/7',
    );
  });
});

describe('createRenderer', () => {
  const card: CourseCard = {
    id: '42',
    title: 'Design Patterns',
    lessons: 94,
    durationMinutes: 750,
    price: { amount: 49, currency: 'EUR' },
    level: 'intermediate',
  };

  it('compact shows the title, lessons with duration, and the price', () => {
    expect(createRenderer('compact')(card)).toEqual(['Design Patterns', '94 lessons, 12 h 30 min', '49.00 EUR']);
    expect(createRenderer('compact')({ ...card, durationMinutes: 45, price: null })).toEqual([
      'Design Patterns',
      '94 lessons, 45 min',
      'Free',
    ]);
  });

  it('full adds the level', () => {
    expect(createRenderer('full')({ ...card, durationMinutes: 60 })).toEqual([
      'Design Patterns',
      '94 lessons, 1 h 0 min',
      '49.00 EUR',
      'Level: Intermediate',
    ]);
  });

  it('rejects an unknown layout', () => {
    expect(() => createRenderer('wide')).toThrow('Unknown layout: wide');
  });

  it('a renderer works with any CourseCard, whichever API it came from', async () => {
    const render = createRenderer('compact');
    const http = fakeHttp();

    const fromV1 = render(await createCourseSource(config('v1'), http).load('42'));
    const fromV2 = render(await createCourseSource(config('v2'), http).load('vue-basics'));

    expect(fromV1[0]).toBe('Design Patterns');
    expect(fromV2).toEqual(['Vue Basics', '3 lessons, 46 min', 'Free']);
  });
});

describe('the new layers instead of the old widget', () => {
  it.each([
    ['v1', '42', 'compact'],
    ['v1', '42', 'full'],
    ['v2', 'vue-basics', 'compact'],
    ['v2', 'vue-basics', 'full'],
  ])('%s course %s in the %s layout shows what the old widget showed', async (api, courseId, layout) => {
    const http = fakeHttp();

    const before = await renderLegacyWidget(courseId, { ...config(api), layout }, http);
    const after = createRenderer(layout)(await createCourseSource(config(api), http).load(courseId));

    expect(after).toEqual(before);
  });
});
