import type { CourseTreeDto } from '../../src/course-tree';

export function courseTree(): CourseTreeDto {
  return {
    id: 'patterns',
    title: 'Design Patterns',
    sections: [
      {
        id: 's1',
        title: 'Behavioral',
        topics: [
          {
            id: 't1',
            title: 'Observer',
            exercises: [
              { id: 'x1', title: 'Subscribe', durationMinutes: 20 },
              { id: 'x2', title: 'Unsubscribe', durationMinutes: 15 },
            ],
          },
          { id: 't2', title: 'Mediator', exercises: [{ id: 'x3', title: 'Chat room', durationMinutes: 30 }] },
        ],
      },
      {
        id: 's2',
        title: 'Async',
        topics: [{ id: 't3', title: 'Retry', exercises: [] }],
      },
    ],
  };
}
