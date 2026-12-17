import { canIssueCertificate, createCertificate, type Certificate } from '../domain/certificate';
import { systemClock } from '../infrastructure/system-clock';
import type { IssueDeps } from './ports';

export type IssueResult = { ok: true; certificate: Certificate } | { ok: false; reason: 'no-progress' | 'not-finished' };

export type IssueCertificate = (studentId: string, courseId: string) => Promise<IssueResult>;

// TODO: the use case picks its own clock from infrastructure. It should get everything through IssueDeps.
export function createIssueCertificate(deps: IssueDeps): IssueCertificate {
  const clock = deps.clock ?? systemClock;
  return async (studentId, courseId) => {
    const existing = await deps.certificates.find(studentId, courseId);
    if (existing) return { ok: true, certificate: existing };
    const progress = await deps.progress.get(studentId, courseId);
    if (!progress) return { ok: false, reason: 'no-progress' };
    if (!canIssueCertificate(progress)) return { ok: false, reason: 'not-finished' };
    const certificate = createCertificate(progress, deps.nextId(), clock.now());
    await deps.certificates.save(certificate);
    return { ok: true, certificate };
  };
}
