import type { Certificate } from '../domain/certificate';

export interface CertificateCard {
  id: string;
  title: string;
  line: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatIssuedDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function certificateCards(certificates: Certificate[]): CertificateCard[] {
  return [...certificates]
    .sort((a, b) => (a.issuedAt < b.issuedAt ? 1 : a.issuedAt > b.issuedAt ? -1 : 0))
    .map((c) => ({ id: c.id, title: c.courseTitle, line: `Issued to ${c.studentName} on ${formatIssuedDate(c.issuedAt)}` }));
}
