export interface LessonNode {
  type: 'lesson';
  title: string;
  children: ContentNode[];
}

export interface SectionNode {
  type: 'section';
  title: string;
  children: ContentNode[];
}

export interface TextNode {
  type: 'text';
  text: string;
}

export interface CodeNode {
  type: 'code';
  language: string;
  source: string;
}

export interface QuizNode {
  type: 'quiz';
  question: string;
  options: string[];
  // Index of the correct option.
  answer: number;
}

export interface ImageNode {
  type: 'image';
  src: string;
  alt: string;
}

export type ContentNode = SectionNode | TextNode | CodeNode | QuizNode | ImageNode;

export type AnyNode = LessonNode | ContentNode;

export const sampleLesson: LessonNode = {
  type: 'lesson',
  title: 'Promises',
  children: [
    { type: 'text', text: 'A promise is an object for a result that is not ready yet.' },
    {
      type: 'section',
      title: 'Creating a promise',
      children: [
        { type: 'code', language: 'ts', source: "const ready = Promise.resolve(42);\n\nready.then((value) => console.log(value));\n" },
        { type: 'image', src: '/img/promise-states.svg', alt: 'Pending, fulfilled and rejected states' },
      ],
    },
    {
      type: 'section',
      title: 'Check yourself',
      children: [
        { type: 'text', text: 'Answer   one question\nbefore the next lesson.' },
        { type: 'quiz', question: 'What does Promise.resolve(42) return?', options: ['42', 'A promise', 'undefined'], answer: 1 },
      ],
    },
  ],
};
