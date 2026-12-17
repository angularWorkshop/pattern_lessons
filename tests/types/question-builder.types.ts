// Type checks: only tsc reads this file. A line under @ts-expect-error must be an error.
import type { MultipleChoiceQuestion, SingleChoiceQuestion } from '../../src/question.js';
import { question } from '../../src/question-builder.js';

// Nothing is set yet.
// @ts-expect-error build needs the text, the options and the answer
question().build();

// @ts-expect-error no answer yet
question().text('Which pattern?').options('Builder', 'Factory').build();

// @ts-expect-error no text yet
question().options('Builder', 'Factory').answer('Builder').build();

// @ts-expect-error no options yet
question().text('Which pattern?').answers('Builder').build();

// hint and points are not required steps.
// @ts-expect-error optional steps do not replace required ones
question().text('Which pattern?').options('Builder', 'Factory').hint('Think about steps').points(2).build();

// A complete single-choice question, in any order of steps.
expectTypeOf(question().text('Which pattern?').options('Builder', 'Factory').answer('Builder').build())
  .toEqualTypeOf<SingleChoiceQuestion>();
expectTypeOf(question().answer('Builder').hint('Steps').options('Builder', 'Factory').text('Which?').points(2).build())
  .toEqualTypeOf<SingleChoiceQuestion>();

// answers() gives a multiple-choice question.
expectTypeOf(question().text('Which are creational?').options('Builder', 'Adapter', 'Factory').answers('Builder', 'Factory').build())
  .toEqualTypeOf<MultipleChoiceQuestion>();

// The last answer step decides the result type.
expectTypeOf(question().text('Q').options('A', 'B').answers('A', 'B').answer('A').build())
  .toEqualTypeOf<SingleChoiceQuestion>();

// A base without required steps stays incomplete after another builder is made from it.
const base = question().options('Yes', 'No');
export const complete = base.text('Is Builder creational?').answer('Yes').build();
// @ts-expect-error the base itself still has no text and no answer
base.build();

// The result has the field for its kind only.
const single = question().text('Q').options('A', 'B').answer('A').build();
expectTypeOf(single.answer).toEqualTypeOf<string>();
// @ts-expect-error a single-choice question has no answers list
export const noList = single.answers;
