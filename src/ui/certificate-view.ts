import type { Certificate } from '../domain/certificate';
import type { FetchFn } from '../infrastructure/http';
import { createHttpCertificateStore } from '../infrastructure/http-certificate-store';
import { formatIssuedDate } from '../utils';

export interface CertificateCard {
  id: string;
  title: string;
  line: string;
}

export function certificateCards(certificates: Certificate[]): CertificateCard[] {
  return [...certificates]
    .sort((a, b) => (a.issuedAt < b.issuedAt ? 1 : a.issuedAt > b.issuedAt ? -1 : 0))
    .map((c) => ({ id: c.id, title: c.courseTitle, line: `Issued to ${c.studentName} on ${formatIssuedDate(c.issuedAt)}` }));
}

// TODO: the view loads data over HTTP by itself. Leave the view with ready data only.
export async function loadCertificateCards(fetchFn: FetchFn, apiUrl: string, studentId: string): Promise<CertificateCard[]> {
  const store = createHttpCertificateStore(fetchFn, apiUrl);
  return certificateCards(await store.listFor(studentId));
}
