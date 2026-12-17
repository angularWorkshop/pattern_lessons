export interface Student {
  name: string;
  email: string;
  group: string;
}

export interface SkippedRow {
  // 1-based number of the data row, without the CSV header.
  row: number;
  reason: string;
}

export interface ImportReport {
  imported: number;
  skipped: SkippedRow[];
}

export interface StudentStore {
  saveMany(students: Student[]): Promise<void>;
}

export const DEFAULT_GROUP = 'general';

export class MemoryStudentStore implements StudentStore {
  readonly saved: Student[] = [];

  async saveMany(students: Student[]): Promise<void> {
    this.saved.push(...students);
  }
}
