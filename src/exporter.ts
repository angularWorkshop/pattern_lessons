import { slugify, type ExportDestination, type Report, type ReportFormat } from './report';

export interface ReportExporter {
  export(report: Report): Promise<string>;
}

export function createExporter(format: ReportFormat, destination: ExportDestination): ReportExporter {
  return {
    async export(report) {
      if (report.rows.length === 0) throw new Error('Nothing to export');
      return destination.send({
        name: `${slugify(report.title)}.${format.extension}`,
        mimeType: format.mimeType,
        content: format.render(report),
      });
    },
  };
}
