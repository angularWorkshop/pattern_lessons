import type { ReaderFactory } from '../../src/progress-reader.js';
import type { StudentCase } from '../student-case.js';

// TODO: write the contract of ProgressReader: what every reader must do, whatever it reads from.
// Each check gets a factory: createReader(seed) returns a reader that already holds the seed.
// The same checks run on both real readers and must catch each broken one in tests/unit/mutants/readers.ts.
export const cases: StudentCase<ReaderFactory>[] = [];
