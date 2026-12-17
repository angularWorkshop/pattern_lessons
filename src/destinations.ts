import type { Clipboard, CloudStorage, ExportDestination, FileSaver } from './report';

export function toDownload(saver: FileSaver): ExportDestination {
  return {
    async send(file) {
      saver.save(file.name, file.mimeType, file.content);
      return `Downloaded ${file.name}`;
    },
  };
}

export function toClipboard(clipboard: Clipboard): ExportDestination {
  return {
    async send(file) {
      await clipboard.writeText(file.content);
      return 'Copied to clipboard';
    },
  };
}

export function toCloud(storage: CloudStorage, folder: string): ExportDestination {
  return {
    async send(file) {
      const { url } = await storage.upload(`${folder}/${file.name}`, file.content, file.mimeType);
      return `Uploaded to ${url}`;
    },
  };
}
