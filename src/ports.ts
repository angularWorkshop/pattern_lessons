export interface Course {
  id: string;
  title: string;
}

export interface Enrollment {
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface CourseRepository {
  getById(id: string): Promise<Course | null>;
}

export interface EnrollmentStore {
  has(studentId: string, courseId: string): Promise<boolean>;
  add(enrollment: Enrollment): Promise<void>;
  listFor(studentId: string): Promise<Enrollment[]>;
}

export interface Clock {
  now(): Date;
}
