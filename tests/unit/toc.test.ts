import { sampleLesson, type ContentNode, type LessonNode } from '../../src/content.js';
import { toMarkdown } from '../../src/markdown.js';
import { tocVisitor } from '../../src/toc.js';
import { visit } from '../../src/visit.js';

const lessonOf = (...children: ContentNode[]): LessonNode => ({ type: 'lesson', title: 'L', children });

const nested = lessonOf(
  { type: 'text', text: 'Intro' },
  {
    type: 'section',
    title: 'A',
    children: [
      { type: 'section', title: 'A.1', children: [{ type: 'section', title: 'A.1.a', children: [] }] },
      { type: 'code', language: 'ts', source: 'a' },
    ],
  },
  { type: 'section', title: 'B', children: [] },
);

describe('tocVisitor', () => {
  it('lists sections in document order with their depth', () => {
    expect(visit(nested, tocVisitor)).toEqual([
      { title: 'A', depth: 1 },
      { title: 'A.1', depth: 2 },
      { title: 'A.1.a', depth: 3 },
      { title: 'B', depth: 1 },
    ]);
  });

  it('gives an empty list when there are no sections', () => {
    expect(visit(lessonOf({ type: 'text', text: 'Only text' }), tocVisitor)).toEqual([]);
  });
});

describe('toMarkdown with toc', () => {
  it('puts the contents right after the title, indented by depth', () => {
    expect(toMarkdown(nested, { toc: true })).toBe(
      [
        '# L',
        '',
        '- A',
        '  - A.1',
        '    - A.1.a',
        '- B',
        '',
        'Intro',
        '',
        '## A',
        '',
        '### A.1',
        '',
        '#### A.1.a',
        '',
        '```ts',
        'a',
        '```',
        '',
        '## B',
        '',
      ].join('\n'),
    );
  });

  it('adds no contents block when the lesson has no sections', () => {
    expect(toMarkdown(lessonOf({ type: 'text', text: 'Only text' }), { toc: true })).toBe('# L\n\nOnly text\n');
  });

  it('adds contents only when asked', () => {
    expect(toMarkdown(sampleLesson, { toc: true }).split('\n\n')[1]).toBe('- Creating a promise\n- Check yourself');
    expect(toMarkdown(sampleLesson, { toc: false })).toBe(toMarkdown(sampleLesson));
  });
});
