import { canIssueCertificate, formatCertificateLine, parseEnrollment } from '../../src/certificates.js';
import type { CertificateRules } from '../../src/enrollment.js';
import { failingCases } from '../student-case.js';
import { cases } from '../student/certificates.cases.js';
import {
  emptyDateIsNotNull,
  issuesWithoutFinishDate,
  keepsSpacesAroundFields,
  needsMoreThanAllLessons,
} from './mutants/certificates.js';

const real: CertificateRules = { parseEnrollment, canIssueCertificate, formatCertificateLine };

describe('your checks in tests/student/certificates.cases.ts', () => {
  it('there are at least 4 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(4);
  });

  it('all of them pass on the real module', async () => {
    expect(await failingCases(cases, real)).toEqual([]);
  });

  it('catch the version that issues a certificate without a finish date', async () => {
    expect(await failingCases(cases, issuesWithoutFinishDate)).not.toEqual([]);
  });

  it('catch the version that wants more lessons than the course has', async () => {
    expect(await failingCases(cases, needsMoreThanAllLessons)).not.toEqual([]);
  });

  it('catch the version that keeps spaces around fields', async () => {
    expect(await failingCases(cases, keepsSpacesAroundFields)).not.toEqual([]);
  });

  it('catch the version that keeps an empty finish date as an empty string', async () => {
    expect(await failingCases(cases, emptyDateIsNotNull)).not.toEqual([]);
  });
});
