export type BlockKind = 'heading' | 'text' | 'quiz';

export interface Block {
  id: string;
  kind: BlockKind;
  text: string;
  tags: string[];
}

export interface LessonOutline {
  title: string;
  blocks: Block[];
}

// What a snapshot history needs from the object whose state it keeps.
export interface Originator<S> {
  save(label: string): S;
  restore(snapshot: S): void;
  // true when the current state is the same as in the snapshot.
  matches(snapshot: S): boolean;
}
