import type { LessonNode } from './content.js';
import type { ContentVisitor } from './visit.js';

// A handler cannot know how deep its section is: visit calls it after its children.
// So each handler returns a function that receives the heading depth and gives Markdown blocks.
export type Render = (depth: number) => string[];

export const MAX_HEADING_DEPTH = 6;

export interface MarkdownOptions {
  toc?: boolean;
}

// TODO: one handler per node type, each returns a Render.
// Headings get deeper with every level of sections; code stays exactly as written.
export const markdownVisitor: ContentVisitor<Render> = {
  lesson: () => {
    throw new Error('Not implemented: markdownVisitor.lesson');
  },
  section: () => {
    throw new Error('Not implemented: markdownVisitor.section');
  },
  text: () => {
    throw new Error('Not implemented: markdownVisitor.text');
  },
  code: () => {
    throw new Error('Not implemented: markdownVisitor.code');
  },
  quiz: () => {
    throw new Error('Not implemented: markdownVisitor.quiz');
  },
  image: () => {
    throw new Error('Not implemented: markdownVisitor.image');
  },
};

// TODO: walk the lesson with markdownVisitor and join the blocks into one Markdown string.
// With { toc: true } the table of contents from tocVisitor goes right after the title.
export function toMarkdown(lesson: LessonNode, options: MarkdownOptions = {}): string {
  throw new Error('Not implemented: toMarkdown');
}
