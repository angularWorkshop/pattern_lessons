import { createIssueCertificate, type IssueCertificate } from './application/issue-certificate';
import type { Clock } from './application/ports';
import { createHttpCertificateStore } from './infrastructure/http-certificate-store';
import { createHttpProgressReader } from './infrastructure/http-progress-reader';
import type { FetchFn } from './infrastructure/http';
import { loadCertificateCards, type CertificateCard } from './ui/certificate-view';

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
  const issue = createIssueCertificate({
    progress: createHttpProgressReader(config.fetchFn, config.apiUrl),
    certificates: createHttpCertificateStore(config.fetchFn, config.apiUrl),
    clock: config.clock,
    nextId: config.nextId,
  });
  return {
    issue,
    cards: (studentId) => loadCertificateCards(config.fetchFn, config.apiUrl, studentId),
  };
}
