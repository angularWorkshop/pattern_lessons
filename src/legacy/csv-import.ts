import { ImportPipeline } from './import-pipeline.js';
import { DEFAULT_GROUP, type Student } from '../student.js';

export interface CsvRow {
  name: string;
  email: string;
  group: string;
}

// name,email,group
export class CsvRosterImport extends ImportPipeline<CsvRow> {
  protected override parse(input: string): CsvRow[] {
    const lines = input.split('\n').map((line) => line.trim()).filter((line) => line !== '');
    return lines.slice(1).map((line) => {
      const [name = '', email = '', group = ''] = line.split(',').map((cell) => cell.trim());
      return { name, email, group };
    });
  }

  protected override validate(row: CsvRow): string | null {
    if (row.name === '') return 'Missing name';
    if (!row.email.includes('@')) return `Invalid email: ${row.email}`;
    return null;
  }

  protected override toStudent(row: CsvRow): Student {
    return { name: row.name, email: row.email.toLowerCase(), group: row.group || DEFAULT_GROUP };
  }
}
