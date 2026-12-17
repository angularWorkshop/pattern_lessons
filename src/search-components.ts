import type { CourseCard, Level } from './catalog.js';

// Parts of the catalog search screen. Each part keeps its own state and reports a change
// through `onChange`. None of them knows about the others. Ready: do not change.

export class SearchBox {
  text = '';

  constructor(private readonly onChange: () => void) {}

  type(text: string): void {
    const next = text.trim();
    if (next === this.text) return;
    this.text = next;
    this.onChange();
  }
}

export class FilterPanel {
  level: Level | 'all' = 'all';
  tags: string[] = [];

  constructor(private readonly onChange: () => void) {}

  setLevel(level: Level | 'all'): void {
    if (level === this.level) return;
    this.level = level;
    this.onChange();
  }

  toggleTag(tag: string): void {
    this.tags = this.tags.includes(tag) ? this.tags.filter((item) => item !== tag) : [...this.tags, tag];
    this.onChange();
  }

  clear(): void {
    if (this.level === 'all' && this.tags.length === 0) return;
    this.level = 'all';
    this.tags = [];
    this.onChange();
  }
}

export class ResultsList {
  items: CourseCard[] = [];
  loading = false;
  error: string | null = null;

  showLoading(): void {
    this.loading = true;
    this.error = null;
  }

  show(items: CourseCard[]): void {
    this.items = items;
    this.loading = false;
    this.error = null;
  }

  showError(message: string): void {
    this.items = [];
    this.loading = false;
    this.error = message;
  }
}
