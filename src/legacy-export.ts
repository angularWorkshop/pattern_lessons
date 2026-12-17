import { slugify, type Clipboard, type CloudStorage, type FileSaver, type Report } from './report';

// The old exporter: one branch for every format and every destination.
// It stays until the release as the reference for what users get today.

export type LegacyExportKind =
  | 'csv-download'
  | 'csv-clipboard'
  | 'csv-cloud'
  | 'json-download'
  | 'json-clipboard'
  | 'json-cloud'
  | 'markdown-download'
  | 'markdown-clipboard'
  | 'markdown-cloud';

export interface LegacyDeps {
  saver: FileSaver;
  clipboard: Clipboard;
  cloud: CloudStorage;
  folder: string;
}

export async function exportReportLegacy(kind: LegacyExportKind, report: Report, deps: LegacyDeps): Promise<string> {
  if (report.rows.length === 0) throw new Error('Nothing to export');
  const slug = slugify(report.title);

  switch (kind) {
    case 'csv-download': {
      const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const csv = ['student,completed,total', ...report.rows.map((r) => `${cell(r.student)},${r.completed},${r.total}`)].join('\n');
      deps.saver.save(`${slug}.csv`, 'text/csv', csv);
      return `Downloaded ${slug}.csv`;
    }
    case 'csv-clipboard': {
      const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const csv = ['student,completed,total', ...report.rows.map((r) => `${cell(r.student)},${r.completed},${r.total}`)].join('\n');
      await deps.clipboard.writeText(csv);
      return 'Copied to clipboard';
    }
    case 'csv-cloud': {
      const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const csv = ['student,completed,total', ...report.rows.map((r) => `${cell(r.student)},${r.completed},${r.total}`)].join('\n');
      const { url } = await deps.cloud.upload(`${deps.folder}/${slug}.csv`, csv, 'text/csv');
      return `Uploaded to ${url}`;
    }
    case 'json-download': {
      const json = JSON.stringify({ title: report.title, rows: report.rows }, null, 2);
      deps.saver.save(`${slug}.json`, 'application/json', json);
      return `Downloaded ${slug}.json`;
    }
    case 'json-clipboard': {
      const json = JSON.stringify({ title: report.title, rows: report.rows }, null, 2);
      await deps.clipboard.writeText(json);
      return 'Copied to clipboard';
    }
    case 'json-cloud': {
      const json = JSON.stringify({ title: report.title, rows: report.rows }, null, 2);
      const { url } = await deps.cloud.upload(`${deps.folder}/${slug}.json`, json, 'application/json');
      return `Uploaded to ${url}`;
    }
    case 'markdown-download': {
      const md = [
        `# ${report.title}`,
        '',
        '| Student | Completed |',
        '|---|---|',
        ...report.rows.map((r) => `| ${r.student.replace(/\|/g, '\\|')} | ${r.completed}/${r.total} |`),
      ].join('\n');
      deps.saver.save(`${slug}.md`, 'text/markdown', md);
      return `Downloaded ${slug}.md`;
    }
    case 'markdown-clipboard': {
      const md = [
        `# ${report.title}`,
        '',
        '| Student | Completed |',
        '|---|---|',
        ...report.rows.map((r) => `| ${r.student.replace(/\|/g, '\\|')} | ${r.completed}/${r.total} |`),
      ].join('\n');
      await deps.clipboard.writeText(md);
      return 'Copied to clipboard';
    }
    case 'markdown-cloud': {
      const md = [
        `# ${report.title}`,
        '',
        '| Student | Completed |',
        '|---|---|',
        ...report.rows.map((r) => `| ${r.student.replace(/\|/g, '\\|')} | ${r.completed}/${r.total} |`),
      ].join('\n');
      const { url } = await deps.cloud.upload(`${deps.folder}/${slug}.md`, md, 'text/markdown');
      return `Uploaded to ${url}`;
    }
  }
}
