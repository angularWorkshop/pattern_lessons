import { ImportPipeline } from './import-pipeline.js';
import { DEFAULT_GROUP, type Student } from '../student.js';

export interface LmsUser {
  fullName: string;
  contact?: { email?: string };
  cohort: string | null;
}

// { "users": [{ "fullName": "...", "contact": { "email": "..." }, "cohort": "..." }] }
export class LmsRosterImport extends ImportPipeline<LmsUser> {
  protected override parse(input: string): LmsUser[] {
    const data = JSON.parse(input) as { users?: unknown };
    if (!Array.isArray(data.users)) throw new Error('Invalid LMS export');
    return data.users as LmsUser[];
  }

  protected override validate(user: LmsUser): string | null {
    return user.contact?.email ? null : 'Missing email';
  }

  protected override toStudent(user: LmsUser): Student {
    return {
      name: user.fullName.trim(),
      email: (user.contact?.email ?? '').toLowerCase(),
      group: user.cohort ?? DEFAULT_GROUP,
    };
  }
}
