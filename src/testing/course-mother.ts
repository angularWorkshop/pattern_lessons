import type { Course } from '../course';

// TODO: named courses for common test situations, built with aCourse().
export const courses = {
  notStarted(): Course {
    throw new Error('Not implemented: courses.notStarted');
  },
  halfDone(): Course {
    throw new Error('Not implemented: courses.halfDone');
  },
  completed(): Course {
    throw new Error('Not implemented: courses.completed');
  },
};
