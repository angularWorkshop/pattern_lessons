import type { CertificateRules } from '../../src/enrollment.js';
import type { StudentCase } from '../student-case.js';

// TODO: add checks that pin down what the certificate module does now.
// Each check is { name, run }, and run uses expect on the functions it receives.
// The checks must pass on the real module and catch each broken version in tests/unit/mutants/.
export const cases: StudentCase<CertificateRules>[] = [];
