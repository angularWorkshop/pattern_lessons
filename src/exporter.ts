import { slugify, type ExportDestination, type Report, type ReportFormat } from './report';

export interface ReportExporter {
  export(report: Report): Promise<string>;
}

// TODO: join any format with any destination, so nine combinations need no code of their own.
export function createExporter(format: ReportFormat, destination: ExportDestination): ReportExporter {
  throw new Error('Not implemented: createExporter');
}
