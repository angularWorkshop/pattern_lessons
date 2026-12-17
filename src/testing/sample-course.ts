import type { Course } from '../domain/course';

export const sampleCourse: Course = {
  id: 'patterns',
  title: 'Design Patterns',
  lessons: [
    { id: 'l1', title: 'Strategy', exerciseIds: ['e1', 'e2'] },
    { id: 'l2', title: 'Adapter', exerciseIds: ['e3'] },
    { id: 'l3', title: 'Command', exerciseIds: ['e4', 'e5'] },
  ],
};
