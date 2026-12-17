import { ImportPipeline } from '../../src/import-pipeline.js';
import { MemoryStudentStore, type Student, type StudentStore } from '../../src/student.js';

// A format made up for the tests: "Name:email" items separated by ";".
// It overrides only the two required steps, so validate stays the default one.
class SemicolonImport extends ImportPipeline<string> {
  readonly trace: string[] = [];

  protected override parse(input: string): string[] {
    this.trace.push('parse');
    if (input === 'broken') throw new Error('Cannot parse input');
    return input.split(';');
  }

  protected override toStudent(item: string): Student {
    this.trace.push(`toStudent ${item}`);
    const [name = '', email = ''] = item.split(':');
    return { name, email, group: 'test' };
  }
}

// The same format with its own validation.
class StrictSemicolonImport extends SemicolonImport {
  protected override validate(item: string): string | null {
    this.trace.push(`validate ${item}`);
    return item.includes('@') ? null : 'No email';
  }
}

function spyStore(): StudentStore & { saveMany: ReturnType<typeof vi.fn> } {
  return { saveMany: vi.fn(async (_students: Student[]) => undefined) };
}

describe('ImportPipeline.run', () => {
  it('parses once, validates and converts each row in order, then saves all students in one call', async () => {
    const store = spyStore();
    const pipeline = new StrictSemicolonImport(store);
    store.saveMany.mockImplementation(async () => {
      pipeline.trace.push('save');
    });

    const report = await pipeline.run('Anna:anna@edu.io;Oleg:oleg@edu.io');

    expect(pipeline.trace).toEqual([
      'parse',
      'validate Anna:anna@edu.io',
      'toStudent Anna:anna@edu.io',
      'validate Oleg:oleg@edu.io',
      'toStudent Oleg:oleg@edu.io',
      'save',
    ]);
    expect(store.saveMany).toHaveBeenCalledTimes(1);
    expect(store.saveMany).toHaveBeenCalledWith([
      { name: 'Anna', email: 'anna@edu.io', group: 'test' },
      { name: 'Oleg', email: 'oleg@edu.io', group: 'test' },
    ]);
    expect(report).toEqual({ imported: 2, skipped: [] });
  });

  it('skips rows that fail validation with their row number and reason, without converting them', async () => {
    const store = new MemoryStudentStore();
    const pipeline = new StrictSemicolonImport(store);

    const report = await pipeline.run('Anna:anna@edu.io;Oleg;Ira:ira@edu.io');

    expect(report).toEqual({ imported: 2, skipped: [{ row: 2, reason: 'No email' }] });
    expect(pipeline.trace).not.toContain('toStudent Oleg');
    expect(store.saved.map((student) => student.name)).toEqual(['Anna', 'Ira']);
  });

  it('accepts every row when the subclass does not override validate', async () => {
    const store = new MemoryStudentStore();

    const report = await new SemicolonImport(store).run('Anna:anna@edu.io;Oleg');

    expect(report).toEqual({ imported: 2, skipped: [] });
    expect(store.saved[1]).toEqual({ name: 'Oleg', email: '', group: 'test' });
  });

  it('keeps the first student with an email and skips later ones, ignoring letter case', async () => {
    const store = new MemoryStudentStore();

    const report = await new SemicolonImport(store).run('Anna:anna@edu.io;Ann:ANNA@edu.io;Oleg:oleg@edu.io');

    expect(report).toEqual({ imported: 2, skipped: [{ row: 2, reason: 'Duplicate email: anna@edu.io' }] });
    expect(store.saved.map((student) => student.name)).toEqual(['Anna', 'Oleg']);
  });

  it('does not call the store when no row is valid', async () => {
    const store = spyStore();

    const report = await new StrictSemicolonImport(store).run('Anna;Oleg');

    expect(report.imported).toBe(0);
    expect(report.skipped).toHaveLength(2);
    expect(store.saveMany).not.toHaveBeenCalled();
  });

  it('rejects when parse throws and does not touch the store', async () => {
    const store = spyStore();

    await expect(new SemicolonImport(store).run('broken')).rejects.toThrow('Cannot parse input');
    expect(store.saveMany).not.toHaveBeenCalled();
  });

  it('passes a store error to the caller', async () => {
    const store = spyStore();
    store.saveMany.mockRejectedValue(new Error('Database is read-only'));

    await expect(new SemicolonImport(store).run('Anna:anna@edu.io')).rejects.toThrow('Database is read-only');
  });
});
