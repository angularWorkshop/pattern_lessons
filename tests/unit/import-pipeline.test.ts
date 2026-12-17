import { createImportPipeline, type ImportSteps } from '../../src/import-pipeline.js';
import { MemoryStudentStore, type Student, type StudentStore } from '../../src/student.js';

// A format made up for the tests: "Name:email" items separated by ";".
const toStudent = (item: string): Student => {
  const [name = '', email = ''] = item.split(':');
  return { name, email, group: 'test' };
};
const semicolon: ImportSteps<string> = { parse: (input) => input.split(';'), toStudent };

function tracedStore(trace: string[]): StudentStore & { saveMany: ReturnType<typeof vi.fn> } {
  return {
    saveMany: vi.fn(async (students: Student[]) => {
      trace.push(`save ${students.length}`);
    }),
  };
}

describe('createImportPipeline', () => {
  it('calls the steps in order: parse, then validate and toStudent per row, then beforeSave and save', async () => {
    const trace: string[] = [];
    const run = createImportPipeline<string>(
      {
        parse: (input) => {
          trace.push('parse');
          return input.split(';');
        },
        validate: (item) => {
          trace.push(`validate ${item}`);
          return null;
        },
        toStudent: (item) => {
          trace.push(`toStudent ${item}`);
          return toStudent(item);
        },
        beforeSave: (students) => {
          trace.push(`beforeSave ${students.length}`);
          return students;
        },
      },
      tracedStore(trace),
    );

    expect(await run('Anna:anna@edu.io;Oleg:oleg@edu.io')).toEqual({ imported: 2, skipped: [] });
    expect(trace).toEqual([
      'parse',
      'validate Anna:anna@edu.io',
      'toStudent Anna:anna@edu.io',
      'validate Oleg:oleg@edu.io',
      'toStudent Oleg:oleg@edu.io',
      'beforeSave 2',
      'save 2',
    ]);
  });

  it('without validate and beforeSave every row passes and is saved as converted', async () => {
    const store = new MemoryStudentStore();

    const report = await createImportPipeline(semicolon, store)('Oleg;Anna:anna@edu.io');

    expect(report).toEqual({ imported: 2, skipped: [] });
    expect(store.saved).toEqual([toStudent('Oleg'), toStudent('Anna:anna@edu.io')]);
  });

  it('saves what beforeSave returns and counts it as imported', async () => {
    const store = new MemoryStudentStore();
    const run = createImportPipeline(
      { ...semicolon, beforeSave: (students) => [...students].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 2) },
      store,
    );

    const report = await run('Oleg:oleg@edu.io;Ira:ira@edu.io;Anna:anna@edu.io');

    expect(report.imported).toBe(2);
    expect(store.saved.map((student) => student.name)).toEqual(['Anna', 'Ira']);
  });

  it('reports rejected rows and duplicate emails by row number and does not convert rejected rows', async () => {
    const store = new MemoryStudentStore();
    const convert = vi.fn(toStudent);
    const run = createImportPipeline(
      { ...semicolon, toStudent: convert, validate: (item) => (item.includes('@') ? null : 'No email') },
      store,
    );

    const report = await run('Anna:anna@edu.io;Oleg;Ann:ANNA@edu.io');

    expect(report).toEqual({
      imported: 1,
      skipped: [
        { row: 2, reason: 'No email' },
        { row: 3, reason: 'Duplicate email: anna@edu.io' },
      ],
    });
    expect(convert).toHaveBeenCalledTimes(2);
  });

  it('an error in a step stops the pipeline: later rows are not processed and nothing is saved', async () => {
    const store = tracedStore([]);
    const validate = vi.fn((item: string) => {
      if (item === 'bad') throw new Error('Validator crashed');
      return null;
    });
    const run = createImportPipeline({ ...semicolon, validate }, store);

    await expect(run('Anna:anna@edu.io;bad;Oleg:oleg@edu.io')).rejects.toThrow('Validator crashed');
    expect(validate).toHaveBeenCalledTimes(2);
    expect(store.saveMany).not.toHaveBeenCalled();
  });

  it('does not call the store when nothing is accepted', async () => {
    const store = tracedStore([]);
    const run = createImportPipeline({ ...semicolon, validate: () => 'Rejected' }, store);

    expect(await run('Anna:anna@edu.io')).toEqual({ imported: 0, skipped: [{ row: 1, reason: 'Rejected' }] });
    expect(store.saveMany).not.toHaveBeenCalled();
  });

  it('one pipeline can run many times, and duplicates are counted per run', async () => {
    const store = new MemoryStudentStore();
    const run = createImportPipeline(semicolon, store);

    await run('Anna:anna@edu.io');
    const second = await run('Anna:anna@edu.io');

    expect(second).toEqual({ imported: 1, skipped: [] });
    expect(store.saved).toHaveLength(2);
  });
});
