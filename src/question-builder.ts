import type { MultipleChoiceQuestion, Question, SingleChoiceQuestion } from './question.js';

export type RequiredStep = 'text' | 'options' | 'answer';

// Done: the required steps already called. Result: what build() returns.
export interface QuestionBuilder<Done extends RequiredStep = never, Result extends Question = SingleChoiceQuestion> {
  text(text: string): QuestionBuilder<Done | 'text', Result>;
  options(...options: string[]): QuestionBuilder<Done | 'options', Result>;
  answer(option: string): QuestionBuilder<Done | 'answer', SingleChoiceQuestion>;
  answers(...options: string[]): QuestionBuilder<Done | 'answer', MultipleChoiceQuestion>;
  hint(text: string): QuestionBuilder<Done, Result>;
  points(points: number): QuestionBuilder<Done, Result>;
  build: [Exclude<RequiredStep, Done>] extends [never]
    ? () => Result
    : { buildNeeds: Exclude<RequiredStep, Done> };
}

interface Draft {
  text?: string;
  options?: string[];
  correct?: { kind: 'single'; answer: string } | { kind: 'multiple'; answers: string[] };
  hint: string | null;
  points: number;
}

const unique = (values: string[]) => [...new Set(values.map((value) => value.trim()).filter(Boolean))];

function builderFrom(draft: Draft) {
  const next = (changes: Partial<Draft>) => builderFrom({ ...draft, ...changes });
  return {
    text: (text: string) => next({ text: text.trim() }),
    options(...options: string[]) {
      const cleaned = unique(options);
      if (cleaned.length < 2) throw new Error('A question needs at least 2 different options');
      return next({ options: cleaned });
    },
    answer: (option: string) => next({ correct: { kind: 'single', answer: option.trim() } }),
    answers(...options: string[]) {
      const answers = unique(options);
      if (answers.length === 0) throw new Error('Choose at least one answer');
      return next({ correct: { kind: 'multiple', answers } });
    },
    hint: (text: string) => next({ hint: text.trim() || null }),
    points(points: number) {
      if (!Number.isInteger(points) || points < 1) throw new Error('Points must be a positive whole number');
      return next({ points });
    },
    build(): Question {
      const { text, options, correct, hint, points } = draft;
      const missing = [!text && 'text', !options && 'options', !correct && 'answer'].filter(Boolean);
      if (!text || !options || !correct) throw new Error(`Question is missing: ${missing.join(', ')}`);
      const chosen = correct.kind === 'single' ? [correct.answer] : correct.answers;
      for (const option of chosen) {
        if (!options.includes(option)) throw new Error(`Answer "${option}" is not among the options`);
      }
      const base = { text, options: [...options], hint, points };
      return correct.kind === 'single'
        ? { kind: 'single', ...base, answer: correct.answer }
        : { kind: 'multiple', ...base, answers: [...correct.answers] };
    },
  };
}

export function question(): QuestionBuilder {
  return builderFrom({ hint: null, points: 1 }) as unknown as QuestionBuilder;
}
