import type { AnyNode, CodeNode, ImageNode, LessonNode, QuizNode, SectionNode, TextNode } from './content.js';

// One handler per node type. Container nodes get the results of their children.
export interface ContentVisitor<R> {
  lesson(node: LessonNode, children: R[]): R;
  section(node: SectionNode, children: R[]): R;
  text(node: TextNode): R;
  code(node: CodeNode): R;
  quiz(node: QuizNode): R;
  image(node: ImageNode): R;
}

// TODO: walk the tree and call the visitor handler that matches the node type.
// A node type that visit does not know about must not pass silently.
export function visit<R>(node: AnyNode, visitor: ContentVisitor<R>): R {
  throw new Error('Not implemented: visit');
}
