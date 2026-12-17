import type { Exercise, NormalizedCourse, Topic } from './entities';
import { upsert } from './entity-table';

function exerciseOf(course: NormalizedCourse, id: string): Exercise {
  const exercise = course.exercises.byId[id];
  if (!exercise) throw new Error(`Unknown exercise: ${id}`);
  return exercise;
}

function topicOf(course: NormalizedCourse, id: string): Topic {
  const topic = course.topics.byId[id];
  if (!topic) throw new Error(`Unknown topic: ${id}`);
  return topic;
}

export function renameExercise(course: NormalizedCourse, id: string, title: string): NormalizedCourse {
  const exercise = exerciseOf(course, id);
  if (exercise.title === title) return course;
  return { ...course, exercises: upsert(course.exercises, { ...exercise, title }) };
}

export function moveExercise(course: NormalizedCourse, exerciseId: string, toTopicId: string): NormalizedCourse {
  const exercise = exerciseOf(course, exerciseId);
  const target = topicOf(course, toTopicId);
  if (exercise.topicId === toTopicId) return course;
  const source = topicOf(course, exercise.topicId);

  let topics = upsert(course.topics, {
    ...source,
    exerciseIds: source.exerciseIds.filter((id) => id !== exerciseId),
  });
  topics = upsert(topics, { ...target, exerciseIds: [...target.exerciseIds, exerciseId] });

  return {
    ...course,
    topics,
    exercises: upsert(course.exercises, { ...exercise, topicId: toTopicId }),
  };
}
