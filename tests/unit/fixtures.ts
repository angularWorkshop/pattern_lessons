import type { CourseDtoV1, CourseDtoV2 } from '../../src/widget-types';

export const v1Course: CourseDtoV1 = {
  course_id: 42,
  name: '  Design Patterns  ',
  lesson_count: '94',
  duration: '12h 30m',
  price_cents: 4900,
  currency: 'EUR',
  difficulty: 2,
};

export const v2Course: CourseDtoV2 = {
  id: 'vue-basics',
  attributes: {
    title: 'Vue Basics',
    lessons: [{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }],
    durationSeconds: 2710,
    price: null,
    level: 'BEGINNER',
  },
};
