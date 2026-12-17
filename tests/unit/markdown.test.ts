import { sampleLesson, type ContentNode, type LessonNode } from '../../src/content.js';
import { markdownVisitor, toMarkdown } from '../../src/markdown.js';
import { lessonStats } from '../../src/stats.js';
import { visit } from '../../src/visit.js';

const lessonOf = (...children: ContentNode[]): LessonNode => ({ type: 'lesson', title: 'L', children });

const sampleMarkdown = [
  '# Promises',
  '',
  'A promise is an object for a result that is not ready yet.',
  '',
  '## Creating a promise',
  '',
  '```ts',
  'const ready = Promise.resolve(42);',
  '',
  'ready.then((value) => console.log(value));',
  '```',
  '',
  '![Pending, fulfilled and rejected states](/img/promise-states.svg)',
  '',
  '## Check yourself',
  '',
  'Answer one question before the next lesson.',
  '',
  '**What does Promise.resolve(42) return?**',
  '- [ ] 42',
  '- [x] A promise',
  '- [ ] undefined',
  '',
].join('\n');

describe('toMarkdown', () => {
  it('exports the sample lesson', () => {
    expect(toMarkdown(sampleLesson)).toBe(sampleMarkdown);
  });

  it('gives an empty lesson just its title', () => {
    expect(toMarkdown(lessonOf())).toBe('# L\n');
  });

  it('makes a nested section one level deeper than its parent', () => {
    const lesson = lessonOf(
      { type: 'section', title: 'A', children: [{ type: 'section', title: 'A.1', children: [] }] },
      { type: 'section', title: 'B', children: [] },
    );
    expect(toMarkdown(lesson)).toBe('# L\n\n## A\n\n### A.1\n\n## B\n');
  });

  it('stops at six levels of headings', () => {
    let node: ContentNode = { type: 'section', title: 'S7', children: [] };
    for (let level = 6; level >= 2; level -= 1) {
      node = { type: 'section', title: `S${level}`, children: [node] };
    }
    const headings = toMarkdown(lessonOf(node)).split('\n\n').slice(-3);
    expect(headings).toEqual(['##### S5', '###### S6', '###### S7\n']);
  });

  it('collapses whitespace in text and skips empty text', () => {
    const lesson = lessonOf({ type: 'text', text: '  one\ttwo\n\nthree  ' }, { type: 'text', text: ' \n ' });
    expect(toMarkdown(lesson)).toBe('# L\n\none two three\n');
  });

  it('keeps code exactly as written, even lines that start with #', () => {
    const lesson = lessonOf({
      type: 'section',
      title: 'Shell',
      children: [{ type: 'code', language: 'bash', source: '# install\n  npm ci\n\n' }],
    });
    expect(toMarkdown(lesson)).toBe('# L\n\n## Shell\n\n```bash\n# install\n  npm ci\n```\n');
  });

  it('makes the fence longer than any run of backticks inside the code', () => {
    const lesson = lessonOf({ type: 'code', language: 'md', source: 'Use ```ts to start a block.\nOr ````.' });
    expect(toMarkdown(lesson)).toBe('# L\n\n`````md\nUse ```ts to start a block.\nOr ````.\n`````\n');
  });

  it('marks the correct quiz option', () => {
    const lesson = lessonOf({ type: 'quiz', question: 'Pick one', options: ['first', 'second'], answer: 0 });
    expect(toMarkdown(lesson)).toBe('# L\n\n**Pick one**\n- [x] first\n- [ ] second\n');
  });

  it('gives visit a render function that takes the heading depth', () => {
    const section: ContentNode = {
      type: 'section',
      title: 'Images',
      children: [{ type: 'image', src: '/a.png', alt: 'A diagram' }],
    };
    const render = visit(section, markdownVisitor);
    expect(render(3)).toEqual(['### Images', '![A diagram](/a.png)']);
    expect(render(2)).toEqual(['## Images', '![A diagram](/a.png)']);
  });

  it('gives the same result every time and leaves the tree and statistics as they were', () => {
    const before = JSON.stringify(sampleLesson);
    const stats = lessonStats(sampleLesson);
    toMarkdown(sampleLesson, { toc: true });
    expect(toMarkdown(sampleLesson)).toBe(sampleMarkdown);
    expect(toMarkdown(sampleLesson)).toBe(sampleMarkdown);
    expect(JSON.stringify(sampleLesson)).toBe(before);
    expect(lessonStats(sampleLesson)).toEqual(stats);
  });
});
