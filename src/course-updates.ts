import type { NormalizedCourse } from './entities';

// TODO: change the normalized course in as few places as possible, without changing the old one.
export function renameExercise(course: NormalizedCourse, id: string, title: string): NormalizedCourse {
  void course;
  void id;
  void title;
  throw new Error('Not implemented: renameExercise');
}

export function moveExercise(course: NormalizedCourse, exerciseId: string, toTopicId: string): NormalizedCourse {
  void course;
  void exerciseId;
  void toTopicId;
  throw new Error('Not implemented: moveExercise');
}
