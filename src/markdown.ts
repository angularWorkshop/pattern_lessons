import type { CodeNode, LessonNode } from './content.js';
import { tocVisitor } from './toc.js';
import { visit, type ContentVisitor } from './visit.js';

// A handler cannot know how deep its section is: visit calls it after its children.
// So each handler returns a function that receives the heading depth and gives Markdown blocks.
export type Render = (depth: number) => string[];

export const MAX_HEADING_DEPTH = 6;

export interface MarkdownOptions {
  toc?: boolean;
}

function heading(depth: number, title: string): string {
  return `${'#'.repeat(Math.min(depth, MAX_HEADING_DEPTH))} ${title}`;
}

function fenceFor(source: string): string {
  const longest = Math.max(0, ...(source.match(/`+/g) ?? []).map((run) => run.length));
  return '`'.repeat(Math.max(3, longest + 1));
}

function codeBlock(node: CodeNode): string {
  const fence = fenceFor(node.source);
  return `${fence}${node.language}\n${node.source.replace(/\n+$/, '')}\n${fence}`;
}

export const markdownVisitor: ContentVisitor<Render> = {
  lesson: (node, children) => (depth) => [heading(depth, node.title), ...children.flatMap((child) => child(depth + 1))],
  section: (node, children) => (depth) => [heading(depth, node.title), ...children.flatMap((child) => child(depth + 1))],
  text: (node) => () => {
    const text = node.text.trim().split(/\s+/).join(' ');
    return text === '' ? [] : [text];
  },
  code: (node) => () => [codeBlock(node)],
  quiz: (node) => () => [
    [`**${node.question}**`, ...node.options.map((option, i) => `- [${i === node.answer ? 'x' : ' '}] ${option}`)].join('\n'),
  ],
  image: (node) => () => [`![${node.alt}](${node.src})`],
};

export function toMarkdown(lesson: LessonNode, options: MarkdownOptions = {}): string {
  const [title = '', ...body] = visit(lesson, markdownVisitor)(1);
  const entries = options.toc ? visit(lesson, tocVisitor) : [];
  const contents = entries.map((entry) => `${'  '.repeat(entry.depth - 1)}- ${entry.title}`).join('\n');
  const blocks = contents === '' ? [title, ...body] : [title, contents, ...body];
  return `${blocks.join('\n\n')}\n`;
}
