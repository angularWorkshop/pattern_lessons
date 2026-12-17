import { formatDigest } from '../../src/legacy-digest';
import { compareWithGoldenMaster, recordGoldenMaster } from '../../src/testing/golden-master';
import { goldenInputs } from '../student/golden-inputs';
import { formatters } from './mutants/formatters';

describe('your inputs in tests/student/golden-inputs.ts', () => {
  it('there are at least 8 of them, each with its own name', () => {
    expect(goldenInputs.length).toBeGreaterThanOrEqual(8);
    const names = goldenInputs.map((g) => g.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('the master holds exactly what the legacy formatter prints', () => {
    const master = recordGoldenMaster(formatDigest, goldenInputs);
    expect(master.map((r) => r.output)).toEqual(goldenInputs.map((g) => formatDigest(structuredClone(g.input))));
  });

  it('they use both languages and both plans', () => {
    expect(new Set(goldenInputs.map((g) => g.input.locale))).toEqual(new Set(['ru', 'en']));
    expect(new Set(goldenInputs.map((g) => g.input.plan))).toEqual(new Set(['free', 'pro']));
  });

  it.each(Object.entries(formatters))('catch the version with a bug: %s', (_, broken) => {
    const master = recordGoldenMaster(formatDigest, goldenInputs);
    expect(compareWithGoldenMaster(broken, master)).not.toEqual([]);
  });
});
