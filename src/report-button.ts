import { AccessDeniedError, type ReportFormat, type ReportGenerator } from './report';

// The download button. It takes any ReportGenerator: the real one or a proxy.
export async function downloadReport(generator: ReportGenerator, courseId: string, format: ReportFormat): Promise<string> {
  try {
    const report = await generator.generate(courseId, format);
    return `Downloaded ${report.format} (${report.bytes} bytes)`;
  } catch (error) {
    if (error instanceof AccessDeniedError) return `Upgrade: ${error.message}`;
    throw error;
  }
}
