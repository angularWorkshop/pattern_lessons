import type { LessonNode } from './content.js';
import type { ContentVisitor } from './visit.js';

export interface LessonStats {
  sections: number;
  words: number;
  codeBlocks: number;
  codeLines: number;
  quizzes: number;
  images: number;
}

export const WORDS_PER_MINUTE = 200;

// TODO: lesson statistics as a visitor. Every handler returns the statistics of its node,
// containers combine what their children returned.
export const statsVisitor: ContentVisitor<LessonStats> = {
  lesson() {
    throw new Error('Not implemented: statsVisitor.lesson');
  },
  section() {
    throw new Error('Not implemented: statsVisitor.section');
  },
  text() {
    throw new Error('Not implemented: statsVisitor.text');
  },
  code() {
    throw new Error('Not implemented: statsVisitor.code');
  },
  quiz() {
    throw new Error('Not implemented: statsVisitor.quiz');
  },
  image() {
    throw new Error('Not implemented: statsVisitor.image');
  },
};

// TODO: the statistics of the whole lesson plus the reading time.
export function lessonStats(lesson: LessonNode): LessonStats & { readingMinutes: number } {
  throw new Error('Not implemented: lessonStats');
}
