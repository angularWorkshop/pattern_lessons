import { take } from '../../src/take.js';

describe('take', () => {
  it('takes the first items of any iterable', () => {
    expect(take(['a', 'b', 'c'], 2)).toEqual(['a', 'b']);
    expect(take(new Set([1, 2]), 5)).toEqual([1, 2]);
    expect(take('xyz', 0)).toEqual([]);
  });

  it('pulls only as many items as it needs and closes the iterator', () => {
    let pulled = 0;
    let closed = false;
    function* lessons() {
      try {
        for (let i = 1; ; i += 1) {
          pulled += 1;
          yield `lesson-${i}`;
        }
      } finally {
        closed = true;
      }
    }

    expect(take(lessons(), 3)).toEqual(['lesson-1', 'lesson-2', 'lesson-3']);
    expect(pulled).toBe(3);
    expect(closed).toBe(true);
  });
});
