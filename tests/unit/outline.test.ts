import type { Course, Topic } from '../../src/course.js';
import { exercisesOf, nextExercise, outline } from '../../src/outline.js';

const course = (): Course => ({
  id: 'patterns',
  sections: [
    {
      id: 's8',
      title: 'Behavioral',
      topics: [
        { id: 't22', title: 'Observer', exercises: [{ id: 'e43', title: 'Emitter' }, { id: 'e44', title: 'Leak' }] },
        { id: 't23', title: 'Mediator', exercises: [{ id: 'e45', title: 'Search' }] },
      ],
    },
    { id: 's9', title: 'Async', topics: [{ id: 't30', title: 'Retry', exercises: [{ id: 'e59', title: 'Policy' }] }] },
  ],
});

// A topic whose exercises are not loaded: reading them is an error.
const notLoaded = (id: string): Topic => ({
  id,
  title: 'Later',
  get exercises(): Topic['exercises'] {
    throw new Error(`Topic not loaded: ${id}`);
  },
});

describe('outline', () => {
  it('walks sections, topics and exercises depth first with their depth', () => {
    const entries = [...outline(course())].map((entry) => `${entry.depth}:${entry.kind}:${entry.id}`);

    expect(entries).toEqual([
      '0:section:s8',
      '1:topic:t22',
      '2:exercise:e43',
      '2:exercise:e44',
      '1:topic:t23',
      '2:exercise:e45',
      '0:section:s9',
      '1:topic:t30',
      '2:exercise:e59',
    ]);
  });

  it('every entry carries the titles of its parents', () => {
    const entries = [...outline(course())];

    expect(entries[0]).toEqual({ kind: 'section', id: 's8', title: 'Behavioral', depth: 0, path: [] });
    expect(entries[1]?.path).toEqual(['Behavioral']);
    expect(entries[5]).toEqual({ kind: 'exercise', id: 'e45', title: 'Search', depth: 2, path: ['Behavioral', 'Mediator'] });
  });

  it('empty sections and topics appear on their own', () => {
    const entries = [...outline({ id: 'c', sections: [{ id: 's1', title: 'Draft', topics: [{ id: 't1', title: 'Empty', exercises: [] }] }, { id: 's2', title: 'Soon', topics: [] }] })];

    expect(entries.map((entry) => entry.id)).toEqual(['s1', 't1', 's2']);
  });

  it('the outline can be walked again from the start', () => {
    const items = outline(course());

    const first = [...items].length;
    const second = [...items].length;

    expect(first).toBe(9);
    expect(second).toBe(9);
  });

  it('a topic entry comes before its exercises are read, and break stops the walk there', () => {
    const data = course();
    data.sections[1]!.topics.push(notLoaded('t31'));
    const seen: string[] = [];

    for (const entry of outline(data)) {
      seen.push(entry.id);
      if (entry.id === 't31') break;
    }

    expect(seen.slice(-2)).toEqual(['e59', 't31']);
  });
});

describe('exercisesOf', () => {
  it('gives only exercises, in course order', () => {
    expect([...exercisesOf(course())].map((exercise) => exercise.id)).toEqual(['e43', 'e44', 'e45', 'e59']);
  });

  it('a course without exercises gives nothing', () => {
    expect([...exercisesOf({ id: 'c', sections: [] })]).toEqual([]);
  });
});

describe('nextExercise', () => {
  it('returns the next exercise across topic and section borders', () => {
    expect(nextExercise(course(), 'e43')?.id).toBe('e44');
    expect(nextExercise(course(), 'e44')?.id).toBe('e45');
    expect(nextExercise(course(), 'e45')?.id).toBe('e59');
  });

  it('returns null after the last exercise and throws for an unknown one', () => {
    expect(nextExercise(course(), 'e59')).toBeNull();
    expect(() => nextExercise(course(), 'e99')).toThrow('Unknown exercise: e99');
  });

  it('does not read topics after the one it needs', () => {
    const data = course();
    data.sections[1]!.topics.push(notLoaded('t31'));

    expect(nextExercise(data, 'e45')?.id).toBe('e59');
  });
});
