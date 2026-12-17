import { ImportPipeline } from './import-pipeline.js';
import { DEFAULT_GROUP, type Student } from './student.js';

export interface LmsUser {
  fullName: string;
  contact?: { email?: string };
  cohort: string | null;
}

// TODO: the steps of the LMS export:
// { "users": [{ "fullName": "...", "contact": { "email": "..." }, "cohort": "..." }] }
export class LmsRosterImport extends ImportPipeline<LmsUser> {
  protected override parse(input: string): LmsUser[] {
    throw new Error('Not implemented: LmsRosterImport.parse');
  }

  protected override validate(user: LmsUser): string | null {
    throw new Error('Not implemented: LmsRosterImport.validate');
  }

  protected override toStudent(user: LmsUser): Student {
    throw new Error('Not implemented: LmsRosterImport.toStudent');
  }
}
