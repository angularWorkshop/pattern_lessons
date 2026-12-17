import { readFileSync } from 'node:fs';
import {
  buildCertificateList,
  canIssueCertificate,
  formatCertificateLine,
  parseEnrollment,
} from '../../src/certificates.js';
import type { Enrollment } from '../../src/enrollment.js';

const finished: Enrollment = { student: 'Ann Lee', courseId: 'ts-basics', done: 12, total: 12, finishedAt: '2026-03-01' };

describe('certificate module after renaming', () => {
  it('parseEnrollment turns an export line into an enrollment', () => {
    expect(parseEnrollment('Ann Lee; ts-basics ;12/12;2026-03-01')).toEqual(finished);
    expect(parseEnrollment('Bob;ts-basics;3/12;').finishedAt).toBeNull();
  });

  it('parseEnrollment rejects a line with the wrong number of fields', () => {
    expect(() => parseEnrollment('Ann Lee;ts-basics;12/12')).toThrow('Bad enrollment line: Ann Lee;ts-basics;12/12');
  });

  it('canIssueCertificate needs every lesson done and a finish date', () => {
    expect(canIssueCertificate(finished)).toBe(true);
    expect(canIssueCertificate({ ...finished, done: 11 })).toBe(false);
    expect(canIssueCertificate({ ...finished, finishedAt: null })).toBe(false);
    expect(canIssueCertificate({ ...finished, done: 0, total: 0 })).toBe(false);
  });

  it('formatCertificateLine builds the line for the certificate list', () => {
    expect(formatCertificateLine(finished)).toBe('Ann Lee: ts-basics, finished 2026-03-01');
  });

  it('buildCertificateList keeps only students who get a certificate and skips empty lines', () => {
    expect(
      buildCertificateList(['Ann Lee;ts-basics;12/12;2026-03-01', '', 'Bob;ts-basics;3/12;', '  ', 'Eve;vue;8/8;2026-02-11']),
    ).toEqual(['Ann Lee: ts-basics, finished 2026-03-01', 'Eve: vue, finished 2026-02-11']);
  });

  it('the old names are gone from the module', async () => {
    const module: Record<string, unknown> = await import('../../src/certificates.js');
    for (const oldName of ['proc', 'chk', 'fmt', 'run']) expect(module[oldName]).toBeUndefined();
  });

  it('the module has no comments left: the names carry the meaning', () => {
    const source = readFileSync(new URL('../../src/certificates.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(/\/\/|\/\*/);
  });
});
