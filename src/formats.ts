import type { ImportSteps, Validator } from './import-pipeline.js';
import { DEFAULT_GROUP } from './student.js';

export interface CsvRow {
  name: string;
  email: string;
  group: string;
}

export interface LmsUser {
  fullName: string;
  contact?: { email?: string };
  cohort: string | null;
}

// TODO: one validator out of several.
export function combineValidators<Row>(...validators: Validator<Row>[]): Validator<Row> {
  throw new Error('Not implemented: combineValidators');
}

// TODO: the steps of the two formats from src/legacy/csv-import.ts and src/legacy/lms-import.ts,
// as plain objects with functions.
export const csvSteps: ImportSteps<CsvRow> = {
  parse() {
    throw new Error('Not implemented: csvSteps.parse');
  },
  toStudent() {
    throw new Error('Not implemented: csvSteps.toStudent');
  },
};

export const lmsSteps: ImportSteps<LmsUser> = {
  parse() {
    throw new Error('Not implemented: lmsSteps.parse');
  },
  toStudent() {
    throw new Error('Not implemented: lmsSteps.toStudent');
  },
};
