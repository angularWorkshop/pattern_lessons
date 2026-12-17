import type { Clipboard, CloudStorage, ExportDestination, FileSaver } from './report';

// TODO: one destination per place. A destination sends any ready file; it does not know the format.

export function toDownload(saver: FileSaver): ExportDestination {
  throw new Error('Not implemented: toDownload');
}

export function toClipboard(clipboard: Clipboard): ExportDestination {
  throw new Error('Not implemented: toClipboard');
}

export function toCloud(storage: CloudStorage, folder: string): ExportDestination {
  throw new Error('Not implemented: toCloud');
}
