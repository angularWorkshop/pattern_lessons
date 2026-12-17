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

export function visit<R>(node: AnyNode, visitor: ContentVisitor<R>): R {
  switch (node.type) {
    case 'lesson':
      return visitor.lesson(node, node.children.map((child) => visit(child, visitor)));
    case 'section':
      return visitor.section(node, node.children.map((child) => visit(child, visitor)));
    case 'text':
      return visitor.text(node);
    case 'code':
      return visitor.code(node);
    case 'quiz':
      return visitor.quiz(node);
    case 'image':
      return visitor.image(node);
    default: {
      const unknown: never = node;
      throw new Error(`Unknown node type: ${(unknown as { type: string }).type}`);
    }
  }
}
