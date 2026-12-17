import type { Block, LessonOutline, Originator } from './outline.js';

export interface OutlineSnapshot {
  readonly label: string;
  readonly takenAt: number;
  readonly state: LessonOutline;
}

export class OutlineEditor implements Originator<OutlineSnapshot> {
  private state: LessonOutline;

  constructor(
    initial: LessonOutline,
    private readonly now: () => number = Date.now,
  ) {
    this.state = structuredClone(initial);
  }

  outline(): LessonOutline {
    return structuredClone(this.state);
  }

  rename(title: string): void {
    this.state.title = title;
  }

  addBlock(block: Block): void {
    this.state.blocks.push(structuredClone(block));
  }

  editBlock(id: string, text: string): void {
    this.block(id).text = text;
  }

  tagBlock(id: string, tag: string): void {
    this.block(id).tags.push(tag);
  }

  removeBlock(id: string): void {
    this.state.blocks = this.state.blocks.filter((block) => block.id !== id);
  }

  save(label: string): OutlineSnapshot {
    return { label, takenAt: this.now(), state: structuredClone(this.state) };
  }

  restore(snapshot: OutlineSnapshot): void {
    this.state = structuredClone(snapshot.state);
  }

  matches(snapshot: OutlineSnapshot): boolean {
    return JSON.stringify(this.state) === JSON.stringify(snapshot.state);
  }

  private block(id: string): Block {
    const block = this.state.blocks.find((item) => item.id === id);
    if (!block) throw new Error(`Block not found: ${id}`);
    return block;
  }
}
