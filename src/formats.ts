import type { ReportFormat } from './report';

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export const csvFormat: ReportFormat = {
  extension: 'csv',
  mimeType: 'text/csv',
  render(report) {
    const lines = report.rows.map((row) => `${csvCell(row.student)},${row.completed},${row.total}`);
    return ['student,completed,total', ...lines].join('\n');
  },
};

export const jsonFormat: ReportFormat = {
  extension: 'json',
  mimeType: 'application/json',
  render(report) {
    return JSON.stringify({ title: report.title, rows: report.rows }, null, 2);
  },
};

export const markdownFormat: ReportFormat = {
  extension: 'md',
  mimeType: 'text/markdown',
  render(report) {
    const lines = report.rows.map((row) => `| ${row.student.replace(/\|/g, '\\|')} | ${row.completed}/${row.total} |`);
    return [`# ${report.title}`, '', '| Student | Completed |', '|---|---|', ...lines].join('\n');
  },
};
