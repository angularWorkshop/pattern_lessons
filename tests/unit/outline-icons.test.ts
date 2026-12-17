import { describe, expect, it } from 'vitest';
import { createIconStylePool } from '../../src/icon-style-pool';
import type { ExerciseStatus, OutlineExercise } from '../../src/icons';
import { outlineIcons } from '../../src/outline-icons';

describe('outlineIcons', () => {
  it('gives every exercise its row and the style of its status', () => {
    const pool = createIconStylePool();

    const icons = outlineIcons(
      [
        { id: 'e1', status: 'done' },
        { id: 'e2', status: 'current' },
        { id: 'e3', status: 'locked' },
      ],
      pool,
    );

    expect(icons).toEqual([
      { exerciseId: 'e1', row: 0, style: { glyph: 'check', color: '#5fd39b', size: 16, strokeWidth: 2 } },
      { exerciseId: 'e2', row: 1, style: { glyph: 'play', color: '#4c8dff', size: 16, strokeWidth: 2.5 } },
      { exerciseId: 'e3', row: 2, style: { glyph: 'lock', color: '#d3e1ff', size: 16, strokeWidth: 1.5 } },
    ]);
  });

  it('three hundred exercises share four styles', () => {
    const statuses: ExerciseStatus[] = ['done', 'current', 'todo', 'locked'];
    const exercises: OutlineExercise[] = Array.from({ length: 300 }, (_, i) => ({
      id: `e${i}`,
      status: statuses[i % 4] ?? 'todo',
    }));
    const pool = createIconStylePool();

    const icons = outlineIcons(exercises, pool);

    expect(icons).toHaveLength(300);
    expect(pool.size()).toBe(4);
    expect(icons[4]?.style).toBe(icons[0]?.style);
    expect(icons[299]?.style).toBe(icons[3]?.style);
    expect(icons[299]?.row).toBe(299);
  });

  it('the row and the exercise stay outside the shared style', () => {
    const pool = createIconStylePool();

    const [first, second] = outlineIcons(
      [
        { id: 'e1', status: 'todo' },
        { id: 'e2', status: 'todo' },
      ],
      pool,
    );

    expect(first?.style).toBe(second?.style);
    expect(Object.keys(first?.style ?? {}).sort()).toEqual(['color', 'glyph', 'size', 'strokeWidth']);
  });

  it('a second outline on the same pool creates no new styles', () => {
    const pool = createIconStylePool();

    const lessonA = outlineIcons([{ id: 'a1', status: 'done' }], pool);
    const lessonB = outlineIcons([{ id: 'b1', status: 'done' }], pool);

    expect(lessonB[0]?.style).toBe(lessonA[0]?.style);
    expect(pool.size()).toBe(1);
  });
});
