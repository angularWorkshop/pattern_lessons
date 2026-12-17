import type { CertificateRules } from '../../src/enrollment.js';
import type { StudentCase } from '../student-case.js';

export const cases: StudentCase<CertificateRules>[] = [
  {
    name: 'parses a line and trims the spaces around fields',
    run: ({ parseEnrollment }) => {
      expect(parseEnrollment(' Ann Lee ; ts-basics ; 12/12 ; 2026-03-01 ')).toEqual({
        student: 'Ann Lee',
        courseId: 'ts-basics',
        done: 12,
        total: 12,
        finishedAt: '2026-03-01',
      });
    },
  },
  {
    name: 'an empty finish date becomes null',
    run: ({ parseEnrollment }) => {
      expect(parseEnrollment('Ann Lee;ts-basics;12/12;').finishedAt).toBeNull();
    },
  },
  {
    name: 'issues a certificate when every lesson is done and there is a finish date',
    run: ({ canIssueCertificate }) => {
      expect(
        canIssueCertificate({ student: 'Ann', courseId: 'ts', done: 12, total: 12, finishedAt: '2026-03-01' }),
      ).toBe(true);
    },
  },
  {
    name: 'does not issue a certificate without a finish date',
    run: ({ canIssueCertificate }) => {
      expect(canIssueCertificate({ student: 'Ann', courseId: 'ts', done: 12, total: 12, finishedAt: null })).toBe(false);
    },
  },
  {
    name: 'formats the certificate line',
    run: ({ formatCertificateLine }) => {
      expect(
        formatCertificateLine({ student: 'Ann', courseId: 'ts', done: 12, total: 12, finishedAt: '2026-03-01' }),
      ).toBe('Ann: ts, finished 2026-03-01');
    },
  },
];
