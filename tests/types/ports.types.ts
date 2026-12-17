import { createCompleteExercise } from '../../src/application/complete-exercise';
import { createGetCourseOutline } from '../../src/application/course-outline';
import type { Clock, CourseCatalog, ProgressStore, RuntimePorts } from '../../src/application/ports';
import { createStartLesson } from '../../src/application/start-lesson';
import type { Course, CourseProgress } from '../../src/domain/course';
import { fixedClock } from '../../src/testing/fixed-clock';
import { createInMemoryCatalog } from '../../src/testing/in-memory-catalog';
import { createInMemoryProgressStore } from '../../src/testing/in-memory-progress-store';

expectTypeOf<CourseCatalog['getCourse']>().toEqualTypeOf<(courseId: string) => Promise<Course | null>>();
expectTypeOf<ProgressStore['load']>().toEqualTypeOf<
  (userId: string, courseId: string) => Promise<CourseProgress | null>
>();
expectTypeOf<ProgressStore['save']>().toEqualTypeOf<(progress: CourseProgress) => Promise<void>>();
expectTypeOf<Clock['now']>().toEqualTypeOf<() => Date>();

const ports = {
  catalog: createInMemoryCatalog([]) satisfies CourseCatalog,
  progress: createInMemoryProgressStore() satisfies ProgressStore,
  clock: fixedClock('2027-01-07T09:30:00.000Z') satisfies Clock,
} satisfies RuntimePorts;

expectTypeOf(createStartLesson).parameters.toEqualTypeOf<[ports: RuntimePorts]>();
expectTypeOf(createCompleteExercise).parameters.toEqualTypeOf<[ports: RuntimePorts]>();
expectTypeOf(createGetCourseOutline).parameters.toEqualTypeOf<[ports: RuntimePorts]>();

// @ts-expect-error a use case gets ports, not a raw fetch
createStartLesson({ ...ports, fetch: globalThis.fetch });
