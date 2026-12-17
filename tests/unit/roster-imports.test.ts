import { CsvRosterImport } from '../../src/csv-import.js';
import { ImportPipeline } from '../../src/import-pipeline.js';
import { LmsRosterImport } from '../../src/lms-import.js';
import { MemoryStudentStore } from '../../src/student.js';

const csv = [
  'name,email,group',
  ' Anna Petrova , Anna@Edu.io , frontend-1 ',
  '',
  'Oleg Ivanov,oleg@edu.io,',
  'Ira,ira.at.edu.io,frontend-1',
  ',ghost@edu.io,frontend-1',
].join('\n');

const lmsExport = JSON.stringify({
  users: [
    { fullName: 'Anna Petrova ', contact: { email: 'ANNA@edu.io' }, cohort: 'frontend-1' },
    { fullName: 'Oleg Ivanov', contact: { email: 'oleg@edu.io' }, cohort: null },
    { fullName: 'No Contact', cohort: 'frontend-1' },
  ],
});

describe('CsvRosterImport', () => {
  it('is an ImportPipeline and imports rows with trimmed cells, lower-case email and the default group', async () => {
    const store = new MemoryStudentStore();
    const pipeline = new CsvRosterImport(store);

    const report = await pipeline.run(csv);

    expect(pipeline).toBeInstanceOf(ImportPipeline);
    expect(report.imported).toBe(2);
    expect(store.saved).toEqual([
      { name: 'Anna Petrova', email: 'anna@edu.io', group: 'frontend-1' },
      { name: 'Oleg Ivanov', email: 'oleg@edu.io', group: 'general' },
    ]);
  });

  it('skips the header and blank lines and reports bad rows by their data row number', async () => {
    const report = await new CsvRosterImport(new MemoryStudentStore()).run(csv);

    expect(report.skipped).toEqual([
      { row: 3, reason: 'Invalid email: ira.at.edu.io' },
      { row: 4, reason: 'Missing name' },
    ]);
  });

  it('a file with only the header imports nothing', async () => {
    const store = new MemoryStudentStore();

    expect(await new CsvRosterImport(store).run('name,email,group\n')).toEqual({ imported: 0, skipped: [] });
    expect(store.saved).toEqual([]);
  });
});

describe('LmsRosterImport', () => {
  it('is an ImportPipeline and maps fullName, contact email and cohort, with the default group for no cohort', async () => {
    const store = new MemoryStudentStore();
    const pipeline = new LmsRosterImport(store);

    const report = await pipeline.run(lmsExport);

    expect(pipeline).toBeInstanceOf(ImportPipeline);
    expect(report).toEqual({ imported: 2, skipped: [{ row: 3, reason: 'Missing email' }] });
    expect(store.saved).toEqual([
      { name: 'Anna Petrova', email: 'anna@edu.io', group: 'frontend-1' },
      { name: 'Oleg Ivanov', email: 'oleg@edu.io', group: 'general' },
    ]);
  });

  it('rejects JSON that is not an LMS export', async () => {
    await expect(new LmsRosterImport(new MemoryStudentStore()).run('{"items":[]}')).rejects.toThrow('Invalid LMS export');
  });

  it('both formats give the same students for the same people', async () => {
    const fromCsv = new MemoryStudentStore();
    const fromLms = new MemoryStudentStore();

    await new CsvRosterImport(fromCsv).run(csv);
    await new LmsRosterImport(fromLms).run(lmsExport);

    expect(fromLms.saved).toEqual(fromCsv.saved);
  });
});
