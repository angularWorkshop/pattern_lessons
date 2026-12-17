import type { ContentVisitor } from './visit.js';

// depth 1 is a section right inside the lesson, 2 is a section inside it, and so on.
export interface TocEntry {
  title: string;
  depth: number;
}

// TODO: collect the section titles in document order, each with its depth.
export const tocVisitor: ContentVisitor<TocEntry[]> = {
  lesson: () => {
    throw new Error('Not implemented: tocVisitor.lesson');
  },
  section: () => {
    throw new Error('Not implemented: tocVisitor.section');
  },
  text: () => {
    throw new Error('Not implemented: tocVisitor.text');
  },
  code: () => {
    throw new Error('Not implemented: tocVisitor.code');
  },
  quiz: () => {
    throw new Error('Not implemented: tocVisitor.quiz');
  },
  image: () => {
    throw new Error('Not implemented: tocVisitor.image');
  },
};
