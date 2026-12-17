export interface ProfileValues {
  name: string;
  bio: string;
  links: string[];
  notify: { email: boolean; push: boolean };
}

// A snapshot of the form as plain data: it survives JSON.stringify and JSON.parse.
export interface FormMemento {
  version: number;
  savedAt: number;
  values: ProfileValues;
}

export const MEMENTO_VERSION = 1;

export const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

// The part of localStorage the draft needs.
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStorage implements KeyValueStorage {
  private readonly items = new Map<string, string>();

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }
}
