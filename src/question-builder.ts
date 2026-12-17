// TODO: build() can be called before the text, the options and the answer are set,
// and it returns a draft where all of them are optional.
// Make the type of the builder know which required steps were called, so an incomplete
// build() does not compile and a complete one returns SingleChoiceQuestion or
// MultipleChoiceQuestion from ./question.js. Check the same at runtime.

export interface QuestionDraft {
  text?: string;
  options?: string[];
  answer?: string;
  answers?: string[];
  hint: string | null;
  points: number;
}

export interface QuestionBuilder {
  text(text: string): QuestionBuilder;
  options(...options: string[]): QuestionBuilder;
  answer(option: string): QuestionBuilder;
  answers(...options: string[]): QuestionBuilder;
  hint(text: string): QuestionBuilder;
  points(points: number): QuestionBuilder;
  build(): QuestionDraft;
}

function builderFrom(draft: QuestionDraft): QuestionBuilder {
  const next = (changes: Partial<QuestionDraft>) => builderFrom({ ...draft, ...changes });
  return {
    text: (text) => next({ text: text.trim() }),
    options: (...options) => next({ options }),
    answer: (option) => next({ answer: option, answers: undefined }),
    answers: (...options) => next({ answers: options, answer: undefined }),
    hint: (text) => next({ hint: text }),
    points: (points) => next({ points }),
    build: () => ({ ...draft }),
  };
}

export function question(): QuestionBuilder {
  return builderFrom({ hint: null, points: 1 });
}
