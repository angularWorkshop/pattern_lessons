import type { AppState, CourseProgress, OutlineSection } from './app-state';
import { createSelector } from './create-selector';
import type { Exercise } from './entities';

const selectCourse = (state: AppState) => state.course;
const selectCompletedIds = (state: AppState) => state.completedIds;
const selectActiveId = (state: AppState) => state.activeExerciseId;

export function selectActiveExercise(state: AppState): Exercise | null {
  const id = state.activeExerciseId;
  return id === null ? null : (state.course.exercises.byId[id] ?? null);
}

export const selectCourseProgress = createSelector(
  [selectCourse, selectCompletedIds],
  (course, completedIds): CourseProgress => {
    const total = course.exercises.ids.length;
    const done = new Set(completedIds);
    const completed = course.exercises.ids.filter((id) => done.has(id)).length;
    return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
  },
);

export const selectOutline = createSelector(
  [selectCourse, selectCompletedIds, selectActiveId],
  (course, completedIds, activeId): OutlineSection[] => {
    const done = new Set(completedIds);
    return course.sections.ids.flatMap((sectionId) => {
      const section = course.sections.byId[sectionId];
      if (!section) return [];
      const topics = section.topicIds.flatMap((topicId) => {
        const topic = course.topics.byId[topicId];
        if (!topic) return [];
        const exercises = topic.exerciseIds.flatMap((exerciseId) => {
          const exercise = course.exercises.byId[exerciseId];
          if (!exercise) return [];
          return [{ id: exercise.id, title: exercise.title, done: done.has(exercise.id), active: exercise.id === activeId }];
        });
        return [
          {
            id: topic.id,
            title: topic.title,
            completed: exercises.filter((e) => e.done).length,
            total: exercises.length,
            exercises,
          },
        ];
      });
      return [{ id: section.id, title: section.title, topics }];
    });
  },
);

export const selectNextExercise = createSelector(
  [selectCourse, selectCompletedIds, selectActiveId],
  (course, completedIds, activeId): Exercise | null => {
    const done = new Set(completedIds);
    const order = course.sections.ids.flatMap((sectionId) =>
      (course.sections.byId[sectionId]?.topicIds ?? []).flatMap((topicId) => course.topics.byId[topicId]?.exerciseIds ?? []),
    );
    const start = activeId === null ? -1 : order.indexOf(activeId);
    const after = order.slice(start + 1).find((id) => !done.has(id));
    const nextId = after ?? order.find((id) => !done.has(id) && id !== activeId);
    return nextId === undefined ? null : (course.exercises.byId[nextId] ?? null);
  },
);
