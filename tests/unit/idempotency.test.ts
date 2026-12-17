import { describe, expect, it, vi } from 'vitest';
import { withIdempotency } from '../../src/idempotency';

interface Body {
  exerciseId: string;
  score: number;
}

const body: Body = { exerciseId: 'ex-1', score: 80 };

function counter() {
  let calls = 0;
  return vi.fn(async (b: Body) => {
    calls += 1;
    return { id: `saved-${calls}`, ...b };
  });
}

describe('withIdempotency', () => {
  it('runs the handler for a new key and returns its result', async () => {
    const handler = counter();
    const save = withIdempotency(handler);

    await expect(save('key-1', body)).resolves.toEqual({ id: 'saved-1', exerciseId: 'ex-1', score: 80 });
    expect(handler).toHaveBeenCalledWith(body);
  });

  it('answers a repeated key with the first result and does not run the handler again', async () => {
    const handler = counter();
    const save = withIdempotency(handler);

    const first = await save('key-1', body);
    const second = await save('key-1', { ...body });

    expect(second).toBe(first);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('runs the handler once for two calls with one key that arrive together', async () => {
    const handler = counter();
    const save = withIdempotency(handler);

    const [a, b] = await Promise.all([save('key-1', body), save('key-1', body)]);

    expect(a).toBe(b);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('rejects a known key that comes with a different body', async () => {
    const handler = counter();
    const save = withIdempotency(handler);

    await save('key-1', body);

    await expect(save('key-1', { exerciseId: 'ex-1', score: 95 })).rejects.toThrow(
      'Idempotency key reused with a different body',
    );
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('forgets a key whose handler failed, so the same request can run again', async () => {
    const handler = vi
      .fn<(b: Body) => Promise<string>>()
      .mockRejectedValueOnce(new Error('disk full'))
      .mockResolvedValueOnce('saved');
    const save = withIdempotency(handler);

    await expect(save('key-1', body)).rejects.toThrow('disk full');
    await expect(save('key-1', body)).resolves.toBe('saved');
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('keeps the keys of two wrapped handlers apart', async () => {
    const first = counter();
    const second = counter();
    const saveA = withIdempotency(first);
    const saveB = withIdempotency(second);

    await saveA('key-1', body);
    await saveB('key-1', body);

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
