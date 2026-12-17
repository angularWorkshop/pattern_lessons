import { formatDigest } from '../../src/legacy-digest';
import { compareWithGoldenMaster, recordGoldenMaster } from '../../src/testing/golden-master';
import { goldenInputs } from './golden-inputs';

// Records the golden master of the legacy formatter on your inputs and prints every output.
describe('golden master of the legacy digest on your inputs', () => {
  if (goldenInputs.length === 0) it.todo('add inputs to tests/student/golden-inputs.ts');
  for (const record of goldenInputs.length > 0 ? recordGoldenMaster(formatDigest, goldenInputs) : []) {
    it(`${record.name}:\n${record.output}\n`, () => {
      expect(compareWithGoldenMaster(formatDigest, [record])).toEqual([]);
    });
  }
});
