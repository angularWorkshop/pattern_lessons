import type { CourseOutline } from './course.js';
import type { ProgressPublisher } from './events.js';

export interface CourseProgress {
  complete(exerciseId: string): void;
}

export function createCourseProgress(course: CourseOutline, events: ProgressPublisher): CourseProgress {
  const done = new Set<string>();
  const allDone = (ids: string[]) => ids.every((id) => done.has(id));

  return {
    complete(exerciseId) {
      const topic = course.topics.find((item) => item.exerciseIds.includes(exerciseId));
      if (!topic) throw new Error(`Unknown exercise: ${exerciseId}`);
      if (done.has(exerciseId)) return;
      done.add(exerciseId);

      events.emit('exercise-completed', { exerciseId, topicId: topic.id });
      if (allDone(topic.exerciseIds)) events.emit('topic-completed', { topicId: topic.id });
      if (course.topics.every((item) => allDone(item.exerciseIds))) {
        events.emit('course-completed', { courseId: course.id });
      }
    },
  };
}
