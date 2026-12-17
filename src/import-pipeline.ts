import type { ImportReport, Student, StudentStore } from './student.js';

// TODO: the common import algorithm lives here, the same for every format.
// Subclasses only say how to read their format and how to turn a row into a student.
export abstract class ImportPipeline<Row> {
  constructor(protected readonly store: StudentStore) {}

  async run(input: string): Promise<ImportReport> {
    throw new Error('Not implemented: run');
  }

  protected abstract parse(input: string): Row[];

  protected abstract toStudent(row: Row): Student;

  // A step a subclass may override. What should happen if it does not?
  protected validate(row: Row): string | null {
    throw new Error('Not implemented: validate');
  }
}
