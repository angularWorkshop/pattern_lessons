import { combineValidators, csvSteps, lmsSteps, type CsvRow } from '../../src/formats.js';
import { createImportPipeline } from '../../src/import-pipeline.js';
import { CsvRosterImport } from '../../src/legacy/csv-import.js';
import { LmsRosterImport } from '../../src/legacy/lms-import.js';
import { MemoryStudentStore } from '../../src/student.js';

const csv = [
  'name,email,group',
  ' Anna Petrova , Anna@Edu.io , frontend-1 ',
  '',
  'Oleg Ivanov,oleg@edu.io,',
  'Ira,ira.at.edu.io,frontend-1',
  ',ghost,frontend-1',
  'Anna P.,anna@edu.io,frontend-2',
].join('\n');

const lmsExport = JSON.stringify({
  users: [
    { fullName: 'Anna Petrova ', contact: { email: 'ANNA@edu.io' }, cohort: 'frontend-1' },
    { fullName: 'Oleg Ivanov', contact: { email: 'oleg@edu.io' }, cohort: null },
    { fullName: 'No Contact', cohort: 'frontend-1' },
  ],
});

describe('csvSteps and lmsSteps', () => {
  it('the CSV pipeline gives the same report and students as the old CsvRosterImport', async () => {
    const before = new MemoryStudentStore();
    const after = new MemoryStudentStore();

    const oldReport = await new CsvRosterImport(before).run(csv);
    const newReport = await createImportPipeline(csvSteps, after)(csv);

    expect(newReport).toEqual(oldReport);
    expect(after.saved).toEqual(before.saved);
    expect(newReport.skipped).toEqual([
      { row: 3, reason: 'Invalid email: ira.at.edu.io' },
      { row: 4, reason: 'Missing name' },
      { row: 5, reason: 'Duplicate email: anna@edu.io' },
    ]);
  });

  it('the LMS pipeline gives the same report and students as the old LmsRosterImport', async () => {
    const before = new MemoryStudentStore();
    const after = new MemoryStudentStore();

    const oldReport = await new LmsRosterImport(before).run(lmsExport);
    const newReport = await createImportPipeline(lmsSteps, after)(lmsExport);

    expect(newReport).toEqual(oldReport);
    expect(after.saved).toEqual(before.saved);
    expect(after.saved[1]).toEqual({ name: 'Oleg Ivanov', email: 'oleg@edu.io', group: 'general' });
  });

  it('the LMS pipeline rejects JSON that is not an export', async () => {
    await expect(createImportPipeline(lmsSteps, new MemoryStudentStore())('{"items":[]}')).rejects.toThrow('Invalid LMS export');
  });

  it('one step of a format can be replaced for a test without touching the others', async () => {
    const store = new MemoryStudentStore();
    const parse = vi.fn((): CsvRow[] => [{ name: 'Anna', email: 'ANNA@edu.io', group: '' }]);

    const report = await createImportPipeline({ ...csvSteps, parse }, store)('ignored');

    expect(parse).toHaveBeenCalledWith('ignored');
    expect(report.imported).toBe(1);
    expect(store.saved).toEqual([{ name: 'Anna', email: 'anna@edu.io', group: 'general' }]);
  });
});

describe('combineValidators', () => {
  it('returns the first reason, stops there, and returns null when every validator passes', () => {
    const second = vi.fn((_row: string) => 'Second');
    const third = vi.fn((_row: string) => 'Third');
    const validate = combineValidators<string>(() => null, second, third);

    expect(validate('row')).toBe('Second');
    expect(third).not.toHaveBeenCalled();
    expect(combineValidators<string>(() => null, () => null)('row')).toBeNull();
    expect(combineValidators<string>()('row')).toBeNull();
  });

  it('adds a school rule to the CSV validation without changing csvSteps', async () => {
    const store = new MemoryStudentStore();
    const schoolOnly = (row: CsvRow) => (row.email.toLowerCase().endsWith('@edu.io') ? null : `Not a school email: ${row.email}`);
    const validate = csvSteps.validate ?? (() => null);
    const run = createImportPipeline({ ...csvSteps, validate: combineValidators(validate, schoolOnly) }, store);

    const report = await run('name,email,group\nAnna,anna@edu.io,\nOleg,oleg@gmail.com,\nIra,ira.at.edu.io,');

    expect(report.skipped).toEqual([
      { row: 2, reason: 'Not a school email: oleg@gmail.com' },
      { row: 3, reason: 'Invalid email: ira.at.edu.io' },
    ]);
    expect(await createImportPipeline(csvSteps, new MemoryStudentStore())('name,email,group\nOleg,oleg@gmail.com,')).toEqual({
      imported: 1,
      skipped: [],
    });
  });
});
