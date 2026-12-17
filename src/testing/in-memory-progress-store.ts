import type { CourseProgress } from '../domain/course';

const keyOf = (userId: string, courseId: string) => `${userId}/${courseId}`;

export function createInMemoryProgressStore(initial: CourseProgress[] = []) {
  const records = new Map(initial.map((p) => [keyOf(p.userId, p.courseId), structuredClone(p)]));
  return {
    async load(userId: string, courseId: string): Promise<CourseProgress | null> {
      const progress = records.get(keyOf(userId, courseId));
      return progress ? structuredClone(progress) : null;
    },
    async save(progress: CourseProgress): Promise<void> {
      records.set(keyOf(progress.userId, progress.courseId), structuredClone(progress));
    },
  };
}
