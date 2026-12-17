import type { ImportReport, Student, StudentStore } from './student.js';

export type Validator<Row> = (row: Row) => string | null;

export interface ImportSteps<Row> {
  parse(input: string): Row[];
  toStudent(row: Row): Student;
  validate?: Validator<Row>;
  beforeSave?: (students: Student[]) => Student[];
}

export type ImportRun = (input: string) => Promise<ImportReport>;

// TODO: the same import algorithm as ImportPipeline.run in src/legacy/import-pipeline.ts,
// but the steps come in as functions instead of subclass methods. Optional steps need defaults.
export function createImportPipeline<Row>(steps: ImportSteps<Row>, store: StudentStore): ImportRun {
  throw new Error('Not implemented: createImportPipeline');
}
