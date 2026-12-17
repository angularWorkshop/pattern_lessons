export interface ReportRow {
  student: string;
  completed: number;
  total: number;
}

export interface Report {
  title: string;
  rows: ReportRow[];
}

export interface ExportFile {
  name: string;
  mimeType: string;
  content: string;
}

export interface ReportFormat {
  readonly extension: string;
  readonly mimeType: string;
  render(report: Report): string;
}

export interface ExportDestination {
  send(file: ExportFile): Promise<string>;
}

export interface FileSaver {
  save(name: string, mimeType: string, content: string): void;
}

export interface Clipboard {
  writeText(text: string): Promise<void>;
}

export interface CloudStorage {
  upload(path: string, content: string, mimeType: string): Promise<{ url: string }>;
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
