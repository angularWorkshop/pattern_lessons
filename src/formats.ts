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

export function combineValidators<Row>(...validators: Validator<Row>[]): Validator<Row> {
  return (row) => {
    for (const validator of validators) {
      const reason = validator(row);
      if (reason !== null) return reason;
    }
    return null;
  };
}

export const csvSteps: ImportSteps<CsvRow> = {
  parse(input) {
    const lines = input.split('\n').map((line) => line.trim()).filter((line) => line !== '');
    return lines.slice(1).map((line) => {
      const [name = '', email = '', group = ''] = line.split(',').map((cell) => cell.trim());
      return { name, email, group };
    });
  },
  validate: combineValidators<CsvRow>(
    (row) => (row.name === '' ? 'Missing name' : null),
    (row) => (row.email.includes('@') ? null : `Invalid email: ${row.email}`),
  ),
  toStudent: (row) => ({ name: row.name, email: row.email.toLowerCase(), group: row.group || DEFAULT_GROUP }),
};

export const lmsSteps: ImportSteps<LmsUser> = {
  parse(input) {
    const data = JSON.parse(input) as { users?: unknown };
    if (!Array.isArray(data.users)) throw new Error('Invalid LMS export');
    return data.users as LmsUser[];
  },
  validate: (user) => (user.contact?.email ? null : 'Missing email'),
  toStudent: (user) => ({
    name: user.fullName.trim(),
    email: (user.contact?.email ?? '').toLowerCase(),
    group: user.cohort ?? DEFAULT_GROUP,
  }),
};
