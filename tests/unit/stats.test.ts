import { sampleLesson, type ContentNode, type LessonNode } from '../../src/content.js';
import { lessonStats, statsVisitor, WORDS_PER_MINUTE } from '../../src/stats.js';
import { visit } from '../../src/visit.js';

const lessonOf = (...children: ContentNode[]): LessonNode => ({ type: 'lesson', title: 'L', children });

describe('statsVisitor', () => {
  it('counts the sample lesson', () => {
    expect(visit(sampleLesson, statsVisitor)).toEqual({
      sections: 2,
      words: 20,
      codeBlocks: 1,
      codeLines: 2,
      quizzes: 1,
      images: 1,
    });
  });

  it('counts words in text nodes split by any whitespace', () => {
    const stats = visit(lessonOf({ type: 'text', text: '  one\ttwo\n\nthree  ' }, { type: 'text', text: '' }), statsVisitor);

    expect(stats.words).toBe(3);
  });

  it('counts only non-empty code lines', () => {
    const stats = visit(
      lessonOf({ type: 'code', language: 'ts', source: 'a();\n\n   \nb();\n' }, { type: 'code', language: 'ts', source: '' }),
      statsVisitor,
    );

    expect(stats).toMatchObject({ codeBlocks: 2, codeLines: 2 });
  });

  it('counts nested sections but not the lesson itself', () => {
    const stats = visit(
      lessonOf({
        type: 'section',
        title: 'A',
        children: [{ type: 'section', title: 'B', children: [{ type: 'section', title: 'C', children: [] }] }],
      }),
      statsVisitor,
    );

    expect(stats.sections).toBe(3);
  });

  it('gives zeros for an empty lesson', () => {
    expect(visit(lessonOf(), statsVisitor)).toEqual({ sections: 0, words: 0, codeBlocks: 0, codeLines: 0, quizzes: 0, images: 0 });
  });

  it('does not change the tree', () => {
    const copy = structuredClone(sampleLesson);

    visit(sampleLesson, statsVisitor);
    visit(sampleLesson, statsVisitor);

    expect(sampleLesson).toEqual(copy);
  });
});

describe('lessonStats', () => {
  it('adds reading time: words per minute rounded up, plus a minute per quiz', () => {
    expect(lessonStats(sampleLesson)).toEqual({
      sections: 2,
      words: 20,
      codeBlocks: 1,
      codeLines: 2,
      quizzes: 1,
      images: 1,
      readingMinutes: 2,
    });

    const words = Array.from({ length: WORDS_PER_MINUTE + 1 }, () => 'word').join(' ');
    expect(lessonStats(lessonOf({ type: 'text', text: words })).readingMinutes).toBe(2);
    expect(lessonStats(lessonOf()).readingMinutes).toBe(0);
  });
});
