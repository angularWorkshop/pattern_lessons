import type { Originator } from './outline.js';

export class SnapshotHistory<S extends { readonly label: string }> {
  private entries: S[];
  private index = 0;

  constructor(
    private readonly originator: Originator<S>,
    private readonly limit: number = 50,
  ) {
    if (limit < 1) throw new Error('History limit must be at least 1');
    this.entries = [originator.save('Opened')];
  }

  record(label: string): boolean {
    const current = this.entries[this.index];
    if (current && this.originator.matches(current)) return false;
    this.entries = this.entries.slice(0, this.index + 1);
    this.entries.push(this.originator.save(label));
    if (this.entries.length > this.limit) this.entries.shift();
    this.index = this.entries.length - 1;
    return true;
  }

  undo(): boolean {
    return this.goTo(this.index - 1);
  }

  redo(): boolean {
    return this.goTo(this.index + 1);
  }

  canUndo(): boolean {
    return this.index > 0;
  }

  canRedo(): boolean {
    return this.index < this.entries.length - 1;
  }

  labels(): string[] {
    return this.entries.map((entry) => entry.label);
  }

  private goTo(index: number): boolean {
    const entry = this.entries[index];
    if (!entry) return false;
    this.originator.restore(entry);
    this.index = index;
    return true;
  }
}
