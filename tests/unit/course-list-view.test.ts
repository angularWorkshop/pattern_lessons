import { describe, expect, it } from 'vitest';
import { courseListView } from '../../src/course-list-view';
import type { CourseListProps } from '../../src/courses';

const courses = [
  { id: 'ts', title: 'TypeScript' },
  { id: 'patterns', title: 'Design Patterns' },
  { id: 'vue', title: 'Vue Basics' },
];

function props(overrides: Partial<CourseListProps> = {}): CourseListProps {
  return { courses, progressByCourse: {}, query: '', failed: false, ...overrides };
}

describe('courseListView', () => {
  it('shows every course with its progress label from plain props', () => {
    const view = courseListView(props({ progressByCourse: { ts: 100, patterns: 40 } }));

    expect(view).toEqual({
      title: 'Courses (3)',
      items: [
        { id: 'ts', title: 'TypeScript', progressLabel: 'Completed' },
        { id: 'patterns', title: 'Design Patterns', progressLabel: '40% done' },
        { id: 'vue', title: 'Vue Basics', progressLabel: 'Not started' },
      ],
      empty: null,
    });
  });

  it('treats an explicit 0 as not started', () => {
    const view = courseListView(props({ progressByCourse: { vue: 0 } }));

    expect(view.items[2]?.progressLabel).toBe('Not started');
  });

  it('filters by the trimmed query without case and counts only the visible courses', () => {
    const view = courseListView(props({ query: '  PAT ' }));

    expect(view.items.map((item) => item.id)).toEqual(['patterns']);
    expect(view.title).toBe('Courses (1)');
    expect(view.empty).toBeNull();
  });

  it('explains an empty search with the trimmed query', () => {
    const view = courseListView(props({ query: ' react ' }));

    expect(view).toEqual({ title: 'Courses (0)', items: [], empty: 'No courses match "react"' });
  });

  it('says there are no courses yet when the catalog is empty', () => {
    expect(courseListView(props({ courses: [], query: 'ts' }))).toEqual({
      title: 'Courses (0)',
      items: [],
      empty: 'No courses yet',
    });
  });

  it('shows the load error instead of the list', () => {
    expect(courseListView(props({ failed: true }))).toEqual({
      title: 'Courses',
      items: [],
      empty: 'Could not load courses',
    });
  });

  it('returns the view model at once and does not change the props', () => {
    const input = props({ progressByCourse: { ts: 10 }, query: ' type ' });
    const snapshot = structuredClone(input);

    const view = courseListView(input);

    expect(view).not.toBeInstanceOf(Promise);
    expect(input).toEqual(snapshot);
  });
});
