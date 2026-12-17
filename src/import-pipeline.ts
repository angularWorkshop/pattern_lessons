import type { ImportReport, Student, StudentStore } from './student.js';

export type Validator<Row> = (row: Row) => string | null;

export interface ImportSteps<Row> {
  parse(input: string): Row[];
  toStudent(row: Row): Student;
  validate?: Validator<Row>;
  beforeSave?: (students: Student[]) => Student[];
}

export type ImportRun = (input: string) => Promise<ImportReport>;

export function createImportPipeline<Row>(steps: ImportSteps<Row>, store: StudentStore): ImportRun {
  const { parse, toStudent, validate = () => null, beforeSave = (students: Student[]) => students } = steps;

  return async (input) => {
    const rows = parse(input);
    const report: ImportReport = { imported: 0, skipped: [] };
    const accepted: Student[] = [];
    const emails = new Set<string>();

    rows.forEach((row, index) => {
      const reason = validate(row);
      if (reason !== null) {
        report.skipped.push({ row: index + 1, reason });
        return;
      }
      const student = toStudent(row);
      const email = student.email.toLowerCase();
      if (emails.has(email)) {
        report.skipped.push({ row: index + 1, reason: `Duplicate email: ${email}` });
        return;
      }
      emails.add(email);
      accepted.push(student);
    });

    const students = beforeSave(accepted);
    if (students.length > 0) await store.saveMany(students);
    report.imported = students.length;
    return report;
  };
}
