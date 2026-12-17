import {
  canIssueCertificate,
  formatCertificateLine,
  parseEnrollment,
} from '../../src/certificates.js';
import type { CertificateRules } from '../../src/enrollment.js';
import { cases } from './certificates.cases.js';

// Runs your checks from certificates.cases.ts against the real module.
const subject: CertificateRules = { parseEnrollment, canIssueCertificate, formatCertificateLine };

describe('your checks on the real certificate module', () => {
  if (cases.length === 0) it.todo('add checks to tests/student/certificates.cases.ts');
  for (const check of cases) {
    it(check.name, () => check.run(subject));
  }
});
