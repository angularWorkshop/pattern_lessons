import { createIssueCertificate, type IssueCertificate } from './application/issue-certificate';
import type { Clock } from './application/ports';
import { createHttpCertificateStore } from './infrastructure/http-certificate-store';
import { createHttpProgressReader } from './infrastructure/http-progress-reader';
import type { FetchFn } from './infrastructure/http';
import { systemClock } from './infrastructure/system-clock';
import { certificateCards, type CertificateCard } from './ui/certificate-view';

export interface CertificateAppConfig {
  fetchFn: FetchFn;
  apiUrl: string;
  nextId: () => string;
  clock?: Clock;
}

export interface CertificateApp {
  issue: IssueCertificate;
  cards(studentId: string): Promise<CertificateCard[]>;
}

export function createCertificateApp(config: CertificateAppConfig): CertificateApp {
  const certificates = createHttpCertificateStore(config.fetchFn, config.apiUrl);
  const issue = createIssueCertificate({
    progress: createHttpProgressReader(config.fetchFn, config.apiUrl),
    certificates,
    clock: config.clock ?? systemClock,
    nextId: config.nextId,
  });
  return {
    issue,
    cards: async (studentId) => certificateCards(await certificates.listFor(studentId)),
  };
}
