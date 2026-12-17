import type { Course } from '../course';
import { aCourse } from './course-builder';

export const courses = {
  notStarted(): Course {
    return aCourse().withSection((s) => s.withExercises(4)).build();
  },
  halfDone(): Course {
    return aCourse()
      .withSection((s) => s.withExercise((e) => e.done(90)).withExercise((e) => e.done(70)))
      .withSection((s) => s.withExercises(2))
      .build();
  },
  completed(): Course {
    return aCourse()
      .withSection((s) => s.withExercise((e) => e.done()).withExercise((e) => e.done(80)))
      .withSection((s) => s.withExercise((e) => e.done(60)).withExercise((e) => e.skipped()))
      .build();
  },
};
