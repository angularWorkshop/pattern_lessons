// A quiz question at the end of a lesson: one correct option or several.
export interface SingleChoiceQuestion {
  kind: 'single';
  text: string;
  options: string[];
  answer: string;
  hint: string | null;
  points: number;
}

export interface MultipleChoiceQuestion {
  kind: 'multiple';
  text: string;
  options: string[];
  answers: string[];
  hint: string | null;
  points: number;
}

export type Question = SingleChoiceQuestion | MultipleChoiceQuestion;
