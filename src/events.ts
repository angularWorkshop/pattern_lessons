export type ProgressEvents = {
  'exercise-completed': { exerciseId: string; topicId: string };
  'topic-completed': { topicId: string };
  'course-completed': { courseId: string };
};
