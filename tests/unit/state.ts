import type { AppState } from '../../src/app-state';
import type { NormalizedCourse } from '../../src/entities';
import { createTable } from '../../src/entity-table';

// Two sections, three topics, five exercises. In the table of exercises x5 comes first,
// but in the course it is the last one: the order of the course is sections → topics → exercises.
export function sampleCourse(): NormalizedCourse {
  return {
    id: 'patterns',
    title: 'Design Patterns',
    sections: createTable([
      { id: 's1', title: 'Behavioral', topicIds: ['t1', 't2'] },
      { id: 's2', title: 'Async', topicIds: ['t3'] },
    ]),
    topics: createTable([
      { id: 't1', sectionId: 's1', title: 'Observer', exerciseIds: ['x1', 'x2'] },
      { id: 't2', sectionId: 's1', title: 'Mediator', exerciseIds: ['x3'] },
      { id: 't3', sectionId: 's2', title: 'Retry', exerciseIds: ['x4', 'x5'] },
    ]),
    exercises: createTable([
      { id: 'x5', topicId: 't3', title: 'Idempotency', durationMinutes: 25 },
      { id: 'x1', topicId: 't1', title: 'Subscribe', durationMinutes: 20 },
      { id: 'x2', topicId: 't1', title: 'Unsubscribe', durationMinutes: 15 },
      { id: 'x3', topicId: 't2', title: 'Chat room', durationMinutes: 30 },
      { id: 'x4', topicId: 't3', title: 'Backoff', durationMinutes: 20 },
    ]),
  };
}

export function sampleState(changes: Partial<AppState> = {}): AppState {
  return { course: sampleCourse(), completedIds: [], activeExerciseId: null, ...changes };
}
