// Type checks: only tsc reads this file. A line under @ts-expect-error must be an error.
// The old names must no longer be exported.
// @ts-expect-error proc was renamed
import { proc } from '../../src/certificates.js';
// @ts-expect-error chk was renamed
import { chk } from '../../src/certificates.js';
// @ts-expect-error fmt was renamed
import { fmt } from '../../src/certificates.js';
// @ts-expect-error run was renamed
import { run } from '../../src/certificates.js';
import {
  buildCertificateList,
  canIssueCertificate,
  formatCertificateLine,
  parseEnrollment,
} from '../../src/certificates.js';
import type { CertificateRules } from '../../src/enrollment.js';

// The new names keep the old signatures.
export const rules: CertificateRules = { parseEnrollment, canIssueCertificate, formatCertificateLine };
export const list: (lines: string[]) => string[] = buildCertificateList;
export const unused = [proc, chk, fmt, run];
