import { describe, expect, it, vi } from 'vitest';
import { toClipboard, toCloud, toDownload } from '../../src/destinations';
import { createExporter } from '../../src/exporter';
import { csvFormat, jsonFormat, markdownFormat } from '../../src/formats';
import { exportReportLegacy, type LegacyDeps, type LegacyExportKind } from '../../src/legacy-export';
import type { ExportDestination, ReportFormat, Report } from '../../src/report';

const report: Report = {
  title: 'Patterns: group A',
  rows: [
    { student: 'Anna', completed: 3, total: 5 },
    { student: 'Lee, Max', completed: 5, total: 5 },
  ],
};

function deps(): LegacyDeps & {
  saver: { save: ReturnType<typeof vi.fn> };
  clipboard: { writeText: ReturnType<typeof vi.fn> };
  cloud: { upload: ReturnType<typeof vi.fn> };
} {
  return {
    saver: { save: vi.fn((_name: string, _mime: string, _content: string) => {}) },
    clipboard: { writeText: vi.fn(async (_text: string) => {}) },
    cloud: { upload: vi.fn(async (path: string) => ({ url: `https://files.example.com/${path}` })) },
    folder: 'reports/2026',
  };
}

const formats: Record<string, ReportFormat> = { csv: csvFormat, json: jsonFormat, markdown: markdownFormat };
const destinations: Record<string, (d: LegacyDeps) => ExportDestination> = {
  download: (d) => toDownload(d.saver),
  clipboard: (d) => toClipboard(d.clipboard),
  cloud: (d) => toCloud(d.cloud, d.folder),
};
const combinations = Object.keys(formats).flatMap((format) =>
  Object.keys(destinations).map((destination) => [format, destination] as const),
);

describe('createExporter', () => {
  it.each(combinations)('%s to %s does exactly what the old exporter did', async (format, destination) => {
    const before = deps();
    const after = deps();

    const oldStatus = await exportReportLegacy(`${format}-${destination}` as LegacyExportKind, report, before);
    const newStatus = await createExporter(formats[format]!, destinations[destination]!(after)).export(report);

    expect(newStatus).toBe(oldStatus);
    expect(after.saver.save.mock.calls).toEqual(before.saver.save.mock.calls);
    expect(after.clipboard.writeText.mock.calls).toEqual(before.clipboard.writeText.mock.calls);
    expect(after.cloud.upload.mock.calls).toEqual(before.cloud.upload.mock.calls);
  });

  it('download saves one file named after the report', async () => {
    const d = deps();

    const status = await createExporter(markdownFormat, toDownload(d.saver)).export(report);

    expect(status).toBe('Downloaded patterns-group-a.md');
    expect(d.saver.save).toHaveBeenCalledTimes(1);
    expect(d.saver.save).toHaveBeenCalledWith('patterns-group-a.md', 'text/markdown', markdownFormat.render(report));
  });

  it('cloud uploads into the folder and reports the URL; an upload error comes through', async () => {
    const d = deps();

    const status = await createExporter(csvFormat, toCloud(d.cloud, 'reports/2026')).export(report);
    d.cloud.upload.mockRejectedValueOnce(new Error('Quota exceeded'));

    expect(status).toBe('Uploaded to https://files.example.com/reports/2026/patterns-group-a.csv');
    expect(d.cloud.upload).toHaveBeenCalledWith('reports/2026/patterns-group-a.csv', csvFormat.render(report), 'text/csv');
    await expect(createExporter(csvFormat, toCloud(d.cloud, 'reports/2026')).export(report)).rejects.toThrow(
      'Quota exceeded',
    );
  });

  it('a clipboard error comes through instead of a success message', async () => {
    const d = deps();
    d.clipboard.writeText.mockRejectedValueOnce(new Error('Clipboard permission denied'));

    await expect(createExporter(jsonFormat, toClipboard(d.clipboard)).export(report)).rejects.toThrow(
      'Clipboard permission denied',
    );
  });

  it('an empty report is not sent anywhere', async () => {
    const d = deps();

    await expect(
      createExporter(jsonFormat, toClipboard(d.clipboard)).export({ title: 'Empty', rows: [] }),
    ).rejects.toThrow('Nothing to export');
    expect(d.clipboard.writeText).not.toHaveBeenCalled();
  });

  it('a new format works with every destination without changing them', async () => {
    const tsv: ReportFormat = {
      extension: 'tsv',
      mimeType: 'text/tab-separated-values',
      render: (r) => r.rows.map((row) => `${row.student}\t${row.completed}`).join('\n'),
    };
    const d = deps();

    expect(await createExporter(tsv, toDownload(d.saver)).export(report)).toBe('Downloaded patterns-group-a.tsv');
    expect(await createExporter(tsv, toClipboard(d.clipboard)).export(report)).toBe('Copied to clipboard');
    expect(await createExporter(tsv, toCloud(d.cloud, 'x')).export(report)).toBe(
      'Uploaded to https://files.example.com/x/patterns-group-a.tsv',
    );
    expect(d.clipboard.writeText).toHaveBeenCalledWith('Anna\t3\nLee, Max\t5');
  });

  it('a new destination works with every format without changing them', async () => {
    const received: string[] = [];
    const email: ExportDestination = {
      send: async (file) => {
        received.push(`${file.name} ${file.mimeType}`);
        return 'Sent by email';
      },
    };

    for (const format of [csvFormat, jsonFormat, markdownFormat]) {
      expect(await createExporter(format, email).export(report)).toBe('Sent by email');
    }
    expect(received).toEqual([
      'patterns-group-a.csv text/csv',
      'patterns-group-a.json application/json',
      'patterns-group-a.md text/markdown',
    ]);
  });
});
