import { describe, expect, it } from 'vitest';
import { normalizeCourse } from '../../src/normalize';
import { courseTree } from './fixtures';

describe('normalizeCourse', () => {
  it('puts every section, topic and exercise into its own table in the course order', () => {
    const course = normalizeCourse(courseTree());

    expect(course.id).toBe('patterns');
    expect(course.title).toBe('Design Patterns');
    expect(course.sections.ids).toEqual(['s1', 's2']);
    expect(course.topics.ids).toEqual(['t1', 't2', 't3']);
    expect(course.exercises.ids).toEqual(['x1', 'x2', 'x3']);
  });

  it('links entities by id instead of nesting them', () => {
    const course = normalizeCourse(courseTree());

    expect(course.sections.byId['s1']).toEqual({ id: 's1', title: 'Behavioral', topicIds: ['t1', 't2'] });
    expect(course.topics.byId['t1']).toEqual({ id: 't1', sectionId: 's1', title: 'Observer', exerciseIds: ['x1', 'x2'] });
    expect(course.topics.byId['t3']?.exerciseIds).toEqual([]);
    expect(course.exercises.byId['x3']).toEqual({ id: 'x3', topicId: 't2', title: 'Chat room', durationMinutes: 30 });
  });

  it('handles a course without sections', () => {
    const course = normalizeCourse({ id: 'empty', title: 'Empty', sections: [] });

    expect(course.sections).toEqual({ byId: {}, ids: [] });
    expect(course.exercises).toEqual({ byId: {}, ids: [] });
  });

  it('rejects an exercise id that appears twice', () => {
    const tree = courseTree();
    tree.sections[1]?.topics[0]?.exercises.push({ id: 'x2', title: 'Copy', durationMinutes: 5 });

    expect(() => normalizeCourse(tree)).toThrow('Duplicate exercise id: x2');
  });

  it('does not change the tree it got', () => {
    const tree = courseTree();

    normalizeCourse(tree);

    expect(tree).toEqual(courseTree());
  });
});
