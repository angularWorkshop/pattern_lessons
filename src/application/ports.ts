import type { Certificate, CourseProgress } from '../domain/certificate';

export interface ProgressReader {
  get(studentId: string, courseId: string): Promise<CourseProgress | null>;
}

export interface CertificateStore {
  find(studentId: string, courseId: string): Promise<Certificate | null>;
  save(certificate: Certificate): Promise<void>;
  listFor(studentId: string): Promise<Certificate[]>;
}

export interface Clock {
  now(): Date;
}

export interface IssueDeps {
  progress: ProgressReader;
  certificates: CertificateStore;
  clock?: Clock;
  nextId: () => string;
}
