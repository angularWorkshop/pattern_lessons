import type { ImportReport, Student, StudentStore } from '../student.js';

export abstract class ImportPipeline<Row> {
  constructor(protected readonly store: StudentStore) {}

  async run(input: string): Promise<ImportReport> {
    const rows = this.parse(input);
    const report: ImportReport = { imported: 0, skipped: [] };
    const students: Student[] = [];
    const emails = new Set<string>();

    rows.forEach((row, index) => {
      const error = this.validate(row);
      if (error !== null) {
        report.skipped.push({ row: index + 1, reason: error });
        return;
      }
      const student = this.toStudent(row);
      const email = student.email.toLowerCase();
      if (emails.has(email)) {
        report.skipped.push({ row: index + 1, reason: `Duplicate email: ${email}` });
        return;
      }
      emails.add(email);
      students.push(student);
    });

    if (students.length > 0) await this.store.saveMany(students);
    report.imported = students.length;
    return report;
  }

  protected abstract parse(input: string): Row[];

  protected abstract toStudent(row: Row): Student;

  protected validate(_row: Row): string | null {
    return null;
  }
}
