import { toOutlineView } from '../../src/ui/outline-view';

describe('toOutlineView', () => {
  it('builds the heading and one numbered item per lesson', () => {
    const view = toOutlineView({
      courseId: 'patterns',
      title: 'Design Patterns',
      percent: 40,
      lessons: [
        { id: 'l1', title: 'Strategy', status: 'completed', done: 2, total: 2 },
        { id: 'l2', title: 'Adapter', status: 'in-progress', done: 0, total: 1 },
        { id: 'l3', title: 'Command', status: 'not-started', done: 0, total: 2 },
      ],
    });
    expect(view).toEqual({
      heading: 'Design Patterns: 40%',
      items: [
        { id: 'l1', label: '1. Strategy', badge: '2/2', state: 'done' },
        { id: 'l2', label: '2. Adapter', badge: '0/1', state: 'current' },
        { id: 'l3', label: '3. Command', badge: '0/2', state: 'todo' },
      ],
    });
  });

  it('shows a course without lessons as an empty list', () => {
    expect(toOutlineView({ courseId: 'draft', title: 'Draft', percent: 0, lessons: [] })).toEqual({
      heading: 'Draft: 0%',
      items: [],
    });
  });
});
