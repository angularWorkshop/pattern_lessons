import { sampleLesson, type AnyNode, type LessonNode } from '../../src/content.js';
import { visit, type ContentVisitor } from '../../src/visit.js';

// A visitor made up for the tests: prints the tree as one line.
const printer: ContentVisitor<string> = {
  lesson: (node, children) => `lesson(${node.title}: ${children.join(', ')})`,
  section: (node, children) => `section(${node.title}: ${children.join(', ')})`,
  text: () => 'text',
  code: (node) => `code ${node.language}`,
  quiz: (node) => `quiz ${node.options.length}`,
  image: (node) => `image ${node.src}`,
};

const tree: LessonNode = {
  type: 'lesson',
  title: 'L',
  children: [
    { type: 'text', text: 'a' },
    {
      type: 'section',
      title: 'S',
      children: [
        { type: 'code', language: 'ts', source: 'x' },
        { type: 'section', title: 'Inner', children: [{ type: 'image', src: '/a.png', alt: 'A' }] },
      ],
    },
    { type: 'quiz', question: 'Q', options: ['1', '2'], answer: 0 },
  ],
};

describe('visit', () => {
  it('calls the handler of each node type and gives containers the results of their children', () => {
    expect(visit(tree, printer)).toBe('lesson(L: text, section(S: code ts, section(Inner: image /a.png)), quiz 2)');
  });

  it('returns the handler result directly for a leaf node', () => {
    expect(visit({ type: 'code', language: 'css', source: '' }, printer)).toBe('code css');
    expect(visit({ type: 'section', title: 'Empty', children: [] }, printer)).toBe('section(Empty: )');
  });

  it('visits children before their parent, in document order, each node once', () => {
    const trace: string[] = [];
    const tracer: ContentVisitor<null> = {
      lesson: (node) => (trace.push(`lesson ${node.title}`), null),
      section: (node) => (trace.push(`section ${node.title}`), null),
      text: (node) => (trace.push(`text ${node.text}`), null),
      code: (node) => (trace.push(`code ${node.source}`), null),
      quiz: (node) => (trace.push(`quiz ${node.question}`), null),
      image: (node) => (trace.push(`image ${node.src}`), null),
    };

    visit(tree, tracer);

    expect(trace).toEqual(['text a', 'code x', 'image /a.png', 'section Inner', 'section S', 'quiz Q', 'lesson L']);
  });

  it('passes the node itself to the handler', () => {
    const image = vi.fn(() => 0);
    const counter: ContentVisitor<number> = {
      lesson: (_node, children) => children.reduce((a, b) => a + b, 0),
      section: (_node, children) => children.reduce((a, b) => a + b, 0),
      text: () => 0,
      code: () => 0,
      quiz: () => 0,
      image,
    };

    visit(sampleLesson, counter);

    expect(image).toHaveBeenCalledTimes(1);
    expect(image).toHaveBeenCalledWith({ type: 'image', src: '/img/promise-states.svg', alt: 'Pending, fulfilled and rejected states' });
  });

  it('a new operation is a new visitor object: the tree and visit stay as they are', () => {
    const countNodes: ContentVisitor<number> = {
      lesson: (_node, children) => 1 + children.reduce((a, b) => a + b, 0),
      section: (_node, children) => 1 + children.reduce((a, b) => a + b, 0),
      text: () => 1,
      code: () => 1,
      quiz: () => 1,
      image: () => 1,
    };

    expect(visit(tree, countNodes)).toBe(7);
    expect(visit(sampleLesson, countNodes)).toBe(8);
  });

  it('works on plain data that came as JSON', () => {
    const fromServer = JSON.parse(JSON.stringify(tree)) as LessonNode;

    expect(visit(fromServer, printer)).toBe(visit(tree, printer));
  });

  it('throws on a node type it does not know', () => {
    const video = { type: 'video', url: '/intro.mp4' } as unknown as AnyNode;
    const lesson = { type: 'lesson', title: 'L', children: [video] } as unknown as AnyNode;

    expect(() => visit(video, printer)).toThrow('Unknown node type: video');
    expect(() => visit(lesson, printer)).toThrow('Unknown node type: video');
  });
});
