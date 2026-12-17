import type { LessonNode } from './content.js';
import { visit, type ContentVisitor } from './visit.js';

export interface LessonStats {
  sections: number;
  words: number;
  codeBlocks: number;
  codeLines: number;
  quizzes: number;
  images: number;
}

export const WORDS_PER_MINUTE = 200;

const empty: LessonStats = { sections: 0, words: 0, codeBlocks: 0, codeLines: 0, quizzes: 0, images: 0 };

function sum(parts: LessonStats[]): LessonStats {
  return parts.reduce(
    (total, part) => ({
      sections: total.sections + part.sections,
      words: total.words + part.words,
      codeBlocks: total.codeBlocks + part.codeBlocks,
      codeLines: total.codeLines + part.codeLines,
      quizzes: total.quizzes + part.quizzes,
      images: total.images + part.images,
    }),
    empty,
  );
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word !== '').length;
}

export const statsVisitor: ContentVisitor<LessonStats> = {
  lesson: (_node, children) => sum(children),
  section: (_node, children) => {
    const total = sum(children);
    return { ...total, sections: total.sections + 1 };
  },
  text: (node) => ({ ...empty, words: countWords(node.text) }),
  code: (node) => ({
    ...empty,
    codeBlocks: 1,
    codeLines: node.source.split('\n').filter((line) => line.trim() !== '').length,
  }),
  quiz: () => ({ ...empty, quizzes: 1 }),
  image: () => ({ ...empty, images: 1 }),
};

export function lessonStats(lesson: LessonNode): LessonStats & { readingMinutes: number } {
  const stats = visit(lesson, statsVisitor);
  return { ...stats, readingMinutes: Math.ceil(stats.words / WORDS_PER_MINUTE) + stats.quizzes };
}
