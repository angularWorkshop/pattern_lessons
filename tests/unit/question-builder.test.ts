import { question } from '../../src/question-builder.js';

// Calls build() on a builder the types say is incomplete, as plain JavaScript could.
const forceBuild = (builder: unknown) => (builder as { build(): unknown }).build();

describe('question builder: result', () => {
  it('a single-choice question with defaults', () => {
    expect(question().text('Which pattern builds step by step?').options('Builder', 'Factory').answer('Builder').build()).toEqual({
      kind: 'single',
      text: 'Which pattern builds step by step?',
      options: ['Builder', 'Factory'],
      answer: 'Builder',
      hint: null,
      points: 1,
    });
  });

  it('a multiple-choice question with hint and points, steps in any order', () => {
    const built = question()
      .answers('Builder', 'Factory')
      .points(3)
      .options('Builder', 'Adapter', 'Factory')
      .hint(' Creational ones ')
      .text('Which are creational?')
      .build();

    expect(built).toEqual({
      kind: 'multiple',
      text: 'Which are creational?',
      options: ['Builder', 'Adapter', 'Factory'],
      answers: ['Builder', 'Factory'],
      hint: 'Creational ones',
      points: 3,
    });
  });

  it('options and answers are trimmed, empty ones and repeats are dropped', () => {
    const built = question().text('Q').options(' A ', 'B', '', 'A').answers('A', ' B', 'A').build();

    expect(built).toMatchObject({ options: ['A', 'B'], answers: ['A', 'B'] });
  });

  it('the last answer step decides the kind', () => {
    expect(question().text('Q').options('A', 'B').answers('A', 'B').answer('A').build()).toMatchObject({
      kind: 'single',
      answer: 'A',
    });
    expect(question().text('Q').options('A', 'B').answer('A').answers('B').build()).toMatchObject({
      kind: 'multiple',
      answers: ['B'],
    });
  });

  it('steps return new builders, a base can give several questions', () => {
    const yesNo = question().options('Yes', 'No').points(2);

    const first = yesNo.text('Is Builder creational?').answer('Yes').build();
    const second = yesNo.text('Is Adapter creational?').answer('No').build();

    expect(first).toMatchObject({ text: 'Is Builder creational?', answer: 'Yes', points: 2 });
    expect(second).toMatchObject({ text: 'Is Adapter creational?', answer: 'No', points: 2 });
    expect(first.options).not.toBe(second.options);
    expect(() => forceBuild(yesNo)).toThrow('Question is missing: text, answer');
  });
});

describe('question builder: runtime checks', () => {
  it('build names every missing required step, in the order text, options, answer', () => {
    expect(() => forceBuild(question())).toThrow('Question is missing: text, options, answer');
    expect(() => forceBuild(question().options('A', 'B'))).toThrow('Question is missing: text, answer');
    expect(() => forceBuild(question().text('Q').answer('A'))).toThrow('Question is missing: options');
  });

  it('an empty text counts as missing', () => {
    expect(() => forceBuild(question().text('   ').options('A', 'B').answer('A'))).toThrow('Question is missing: text');
  });

  it('an answer must be one of the options, checked in build', () => {
    expect(() => question().text('Q').answer('C').options('A', 'B').build()).toThrow('Answer "C" is not among the options');
    expect(() => question().text('Q').options('A', 'B').answers('A', 'D').build()).toThrow(
      'Answer "D" is not among the options',
    );
  });

  it('fewer than 2 different options fail on the step', () => {
    expect(() => question().options('A')).toThrow('A question needs at least 2 different options');
    expect(() => question().options('A', ' A ', '')).toThrow('A question needs at least 2 different options');
  });

  it('answers needs at least one answer', () => {
    expect(() => question().answers('', ' ')).toThrow('Choose at least one answer');
  });

  it('points are a positive whole number', () => {
    for (const points of [0, -1, 1.5, Number.NaN]) {
      expect(() => question().points(points)).toThrow('Points must be a positive whole number');
    }
  });

  it('an empty hint means no hint', () => {
    expect(question().text('Q').options('A', 'B').answer('A').hint('  ').build().hint).toBeNull();
  });
});
