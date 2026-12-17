import type { ContentVisitor } from './visit.js';

// depth 1 is a section right inside the lesson, 2 is a section inside it, and so on.
export interface TocEntry {
  title: string;
  depth: number;
}

const none = (): TocEntry[] => [];

export const tocVisitor: ContentVisitor<TocEntry[]> = {
  lesson: (_node, children) => children.flat(),
  section: (node, children) => [
    { title: node.title, depth: 1 },
    ...children.flat().map((entry) => ({ ...entry, depth: entry.depth + 1 })),
  ],
  text: none,
  code: none,
  quiz: none,
  image: none,
};
