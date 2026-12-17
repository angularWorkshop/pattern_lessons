import { canIssueCertificate, createCertificate, type Certificate } from '../domain/certificate';
import type { IssueDeps } from './ports';

export type IssueResult = { ok: true; certificate: Certificate } | { ok: false; reason: 'no-progress' | 'not-finished' };

export type IssueCertificate = (studentId: string, courseId: string) => Promise<IssueResult>;

export function createIssueCertificate(deps: IssueDeps): IssueCertificate {
  return async (studentId, courseId) => {
    const existing = await deps.certificates.find(studentId, courseId);
    if (existing) return { ok: true, certificate: existing };
    const progress = await deps.progress.get(studentId, courseId);
    if (!progress) return { ok: false, reason: 'no-progress' };
    if (!canIssueCertificate(progress)) return { ok: false, reason: 'not-finished' };
    const certificate = createCertificate(progress, deps.nextId(), deps.clock.now());
    await deps.certificates.save(certificate);
    return { ok: true, certificate };
  };
}
