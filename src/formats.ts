import type { ReportFormat } from './report';

// TODO: one object per format. A format only turns a report into text; it does not know where the text goes.
// The texts must stay as they are in src/legacy-export.ts.

export const csvFormat: ReportFormat = {
  extension: 'csv',
  mimeType: 'text/csv',
  render(report) {
    throw new Error('Not implemented: csvFormat.render');
  },
};

export const jsonFormat: ReportFormat = {
  extension: 'json',
  mimeType: 'application/json',
  render(report) {
    throw new Error('Not implemented: jsonFormat.render');
  },
};

export const markdownFormat: ReportFormat = {
  extension: 'md',
  mimeType: 'text/markdown',
  render(report) {
    throw new Error('Not implemented: markdownFormat.render');
  },
};
