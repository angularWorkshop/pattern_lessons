import { ImportPipeline } from './import-pipeline.js';
import { DEFAULT_GROUP, type Student } from './student.js';

export interface CsvRow {
  name: string;
  email: string;
  group: string;
}

// TODO: the steps of the CSV format: name,email,group with a header line.
export class CsvRosterImport extends ImportPipeline<CsvRow> {
  protected override parse(input: string): CsvRow[] {
    throw new Error('Not implemented: CsvRosterImport.parse');
  }

  protected override validate(row: CsvRow): string | null {
    throw new Error('Not implemented: CsvRosterImport.validate');
  }

  protected override toStudent(row: CsvRow): Student {
    throw new Error('Not implemented: CsvRosterImport.toStudent');
  }
}
