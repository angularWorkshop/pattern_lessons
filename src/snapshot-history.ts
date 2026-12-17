import type { Originator } from './outline.js';

// TODO: a history of snapshots for undo and redo. It keeps snapshots only through the
// originator's save, restore and matches and knows nothing about what is inside them.
export class SnapshotHistory<S extends { readonly label: string }> {
  constructor(
    private readonly originator: Originator<S>,
    private readonly limit: number = 50,
  ) {
    throw new Error('Not implemented: SnapshotHistory');
  }

  record(label: string): boolean {
    throw new Error('Not implemented: record');
  }

  undo(): boolean {
    throw new Error('Not implemented: undo');
  }

  redo(): boolean {
    throw new Error('Not implemented: redo');
  }

  canUndo(): boolean {
    throw new Error('Not implemented: canUndo');
  }

  canRedo(): boolean {
    throw new Error('Not implemented: canRedo');
  }

  labels(): string[] {
    throw new Error('Not implemented: labels');
  }
}
