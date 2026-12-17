import { describe, expect, it, vi } from 'vitest';
import type { WidgetEvent } from '../../src/sdk-types';
import type { CourseCard, CourseSource } from '../../src/widget-types';
import { withEvents } from '../../src/with-events';

const card: CourseCard = {
  id: '42',
  title: 'Design Patterns',
  lessons: 94,
  durationMinutes: 750,
  price: null,
  level: 'intermediate',
};

function setup(load: CourseSource['load'] = async () => card) {
  const source = { load: vi.fn(load) };
  const events: WidgetEvent[] = [];
  let time = 1000;
  const now = () => time;
  const advance = (ms: number) => {
    time += ms;
  };
  return { source, events, now, advance };
}

describe('withEvents', () => {
  it('passes the call through and reports the start and the success with the load time', async () => {
    const { source, events, now, advance } = setup();
    source.load.mockImplementation(async () => {
      advance(250);
      return card;
    });

    const result = await withEvents(source, (e) => events.push(e), now).load('42');

    expect(result).toBe(card);
    expect(source.load).toHaveBeenCalledTimes(1);
    expect(source.load).toHaveBeenCalledWith('42');
    expect(events).toEqual([
      { type: 'load-start', courseId: '42' },
      { type: 'load-success', courseId: '42', ms: 250 },
    ]);
  });

  it('reports a failure and rethrows the same error', async () => {
    const failure = new Error('404: course 7');
    const { source, events, now } = setup(async () => {
      throw failure;
    });

    await expect(withEvents(source, (e) => events.push(e), now).load('7')).rejects.toBe(failure);
    expect(events).toEqual([
      { type: 'load-start', courseId: '7' },
      { type: 'load-error', courseId: '7', message: '404: course 7' },
    ]);
  });

  it('a broken event handler does not break loading', async () => {
    const { source, now } = setup();

    const result = await withEvents(
      source,
      () => {
        throw new Error('partner bug');
      },
      now,
    ).load('42');

    expect(result).toBe(card);
  });

  it('keeps the CourseSource interface, so it can wrap itself', async () => {
    const { source, now } = setup();
    const outer: string[] = [];
    const inner: string[] = [];

    const wrapped: CourseSource = withEvents(withEvents(source, (e) => inner.push(e.type), now), (e) => outer.push(e.type), now);

    expect(await wrapped.load('42')).toBe(card);
    expect(inner).toEqual(['load-start', 'load-success']);
    expect(outer).toEqual(['load-start', 'load-success']);
    expect(source.load).toHaveBeenCalledTimes(1);
  });
});
