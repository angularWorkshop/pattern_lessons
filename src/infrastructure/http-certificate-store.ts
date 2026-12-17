import type { CertificateStore } from '../application/ports';
import type { Certificate } from '../domain/certificate';
import type { FetchFn } from './http';

interface CertificateDto {
  id: string;
  student_id: string;
  student_name: string;
  course_id: string;
  course_title: string;
  issued_at: string;
}

function toDto(c: Certificate): CertificateDto {
  return {
    id: c.id,
    student_id: c.studentId,
    student_name: c.studentName,
    course_id: c.courseId,
    course_title: c.courseTitle,
    issued_at: c.issuedAt,
  };
}

function fromDto(dto: CertificateDto): Certificate {
  return {
    id: dto.id,
    studentId: dto.student_id,
    studentName: dto.student_name,
    courseId: dto.course_id,
    courseTitle: dto.course_title,
    issuedAt: dto.issued_at,
  };
}

export function createHttpCertificateStore(fetchFn: FetchFn, apiUrl: string): CertificateStore {
  return {
    async find(studentId, courseId) {
      const response = await fetchFn(`${apiUrl}/students/${studentId}/certificates/${courseId}`);
      if (response.status === 404) return null;
      if (response.status !== 200) throw new Error(`Certificate API responded with ${response.status}`);
      return fromDto((await response.json()) as CertificateDto);
    },
    async save(certificate) {
      const response = await fetchFn(`${apiUrl}/certificates`, { method: 'POST', body: JSON.stringify(toDto(certificate)) });
      if (response.status !== 201) throw new Error(`Certificate API responded with ${response.status}`);
    },
    async listFor(studentId) {
      const response = await fetchFn(`${apiUrl}/students/${studentId}/certificates`);
      if (response.status !== 200) throw new Error(`Certificate API responded with ${response.status}`);
      return ((await response.json()) as CertificateDto[]).map(fromDto);
    },
  };
}
