import { describe, expect, it, vi } from 'vitest';
import { createIssueCertificate } from '../../src/application/issue-certificate';
import type { CertificateStore, ProgressReader } from '../../src/application/ports';
import { canIssueCertificate, createCertificate, type Certificate, type CourseProgress } from '../../src/domain/certificate';
import { createCertificateApp } from '../../src/main';
import { certificateCards } from '../../src/ui/certificate-view';

const NOW = new Date('2026-12-17T09:30:00.000Z');
const clock = { now: () => NOW };

function progress(fields: Partial<CourseProgress> = {}): CourseProgress {
  return {
    studentId: 's1',
    studentName: 'Ann Lee',
    courseId: 'patterns',
    courseTitle: 'Design Patterns',
    completedExercises: 94,
    totalExercises: 94,
    finalProjectPassed: true,
    ...fields,
  };
}

function memoryStore(initial: Certificate[] = []): CertificateStore & { saved: Certificate[] } {
  const saved = [...initial];
  return {
    saved,
    find: async (s, c) => saved.find((x) => x.studentId === s && x.courseId === c) ?? null,
    save: vi.fn(async (certificate: Certificate) => {
      saved.push(certificate);
    }),
    listFor: async (s) => saved.filter((x) => x.studentId === s),
  };
}

const reader = (p: CourseProgress | null): ProgressReader => ({ get: async () => p });

describe('certificate feature behavior', () => {
  it('a certificate needs every exercise and a passed final project', () => {
    expect(canIssueCertificate(progress())).toBe(true);
    expect(canIssueCertificate(progress({ completedExercises: 93 }))).toBe(false);
    expect(canIssueCertificate(progress({ finalProjectPassed: false }))).toBe(false);
    expect(canIssueCertificate(progress({ completedExercises: 0, totalExercises: 0 }))).toBe(false);
  });

  it('createCertificate copies the course data and refuses an unfinished course', () => {
    expect(createCertificate(progress(), 'cert-1', NOW)).toEqual({
      id: 'cert-1',
      studentId: 's1',
      studentName: 'Ann Lee',
      courseId: 'patterns',
      courseTitle: 'Design Patterns',
      issuedAt: '2026-12-17T09:30:00.000Z',
    });
    expect(() => createCertificate(progress({ finalProjectPassed: false }), 'cert-2', NOW)).toThrow(
      'Course is not finished: patterns',
    );
  });

  it('the issue use case saves a new certificate with the clock time', async () => {
    const certificates = memoryStore();
    const issue = createIssueCertificate({ progress: reader(progress()), certificates, clock, nextId: () => 'cert-7' });
    const result = await issue('s1', 'patterns');
    expect(result).toMatchObject({ ok: true, certificate: { id: 'cert-7', issuedAt: NOW.toISOString() } });
    expect(certificates.save).toHaveBeenCalledTimes(1);
  });

  it('the issue use case returns an existing certificate and refuses without progress or when unfinished', async () => {
    const existing = createCertificate(progress(), 'cert-1', new Date('2026-11-01T00:00:00.000Z'));
    const store = memoryStore([existing]);
    const deps = { certificates: store, clock, nextId: () => 'cert-9' };
    expect(await createIssueCertificate({ ...deps, progress: reader(progress()) })('s1', 'patterns')).toEqual({
      ok: true,
      certificate: existing,
    });
    expect(await createIssueCertificate({ ...deps, progress: reader(null) })('s2', 'patterns')).toEqual({
      ok: false,
      reason: 'no-progress',
    });
    expect(
      await createIssueCertificate({ ...deps, progress: reader(progress({ studentId: 's3', completedExercises: 10 })) })(
        's3',
        'patterns',
      ),
    ).toEqual({ ok: false, reason: 'not-finished' });
    expect(store.save).not.toHaveBeenCalled();
  });

  it('certificate cards show the newest first with a readable date', () => {
    const older = createCertificate(progress({ courseTitle: 'TypeScript' }), 'cert-1', new Date('2026-03-05T12:00:00.000Z'));
    const newer = createCertificate(progress(), 'cert-2', NOW);
    expect(certificateCards([older, newer])).toEqual([
      { id: 'cert-2', title: 'Design Patterns', line: 'Issued to Ann Lee on 17 Dec 2026' },
      { id: 'cert-1', title: 'TypeScript', line: 'Issued to Ann Lee on 5 Mar 2026' },
    ]);
  });

  it('the app assembled in main.ts issues over HTTP and shows the cards', async () => {
    const api = 'https://api.edutec.test';
    const posted: unknown[] = [];
    const fetchFn = vi.fn(async (url: string, init?: { method: string; body: string }) => {
      if (init?.method === 'POST') {
        posted.push(JSON.parse(init.body));
        return { status: 201, json: async () => ({}) };
      }
      if (url === `${api}/students/s1/progress/patterns`) {
        return {
          status: 200,
          json: async () => ({
            student_id: 's1',
            student_name: 'Ann Lee',
            course_id: 'patterns',
            course_title: 'Design Patterns',
            completed: 94,
            total: 94,
            final_project_passed: true,
          }),
        };
      }
      if (url === `${api}/students/s1/certificates`) return { status: 200, json: async () => posted };
      return { status: 404, json: async () => ({}) };
    });
    const app = createCertificateApp({ fetchFn, apiUrl: api, nextId: () => 'cert-1', clock });
    expect((await app.issue('s1', 'patterns')).ok).toBe(true);
    expect(posted).toEqual([
      {
        id: 'cert-1',
        student_id: 's1',
        student_name: 'Ann Lee',
        course_id: 'patterns',
        course_title: 'Design Patterns',
        issued_at: '2026-12-17T09:30:00.000Z',
      },
    ]);
    expect(await app.cards('s1')).toEqual([
      { id: 'cert-1', title: 'Design Patterns', line: 'Issued to Ann Lee on 17 Dec 2026' },
    ]);
  });
});
