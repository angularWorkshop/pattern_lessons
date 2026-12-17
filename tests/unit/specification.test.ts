import { describe, expect, it } from 'vitest';
import { and, decide, not, or, spec } from '../../src/specification';

interface Lesson {
  minutes: number;
  published: boolean;
  tags: string[];
}

function rules() {
  return {
    short: spec<Lesson>((l) => l.minutes <= 15, (l) => `Too long: ${l.minutes} min`),
    published: spec<Lesson>((l) => l.published, 'Not published'),
    tagged: spec<Lesson>((l) => l.tags.length > 0, 'No tags'),
  };
}

const lesson = (fields: Partial<Lesson> = {}): Lesson => ({ minutes: 10, published: true, tags: ['ts'], ...fields });

describe('specifications', () => {
  it('a single specification answers and explains a refusal', () => {
    const { short, published, tagged } = rules();
    expect(short.isSatisfiedBy(lesson())).toBe(true);
    expect(short.whyNot(lesson())).toEqual([]);
    expect(short.isSatisfiedBy(lesson({ minutes: 40 }))).toBe(false);
    expect(short.whyNot(lesson({ minutes: 40 }))).toEqual(['Too long: 40 min']);
    expect(published.whyNot(lesson({ published: false }))).toEqual(['Not published']);
  });

  it('and needs every part and lists every failed reason in order', () => {
    const { short, published, tagged } = rules();
    const rule = and(short, published, tagged);
    expect(rule.isSatisfiedBy(lesson())).toBe(true);
    expect(rule.whyNot(lesson())).toEqual([]);
    const bad = lesson({ minutes: 30, tags: [] });
    expect(rule.isSatisfiedBy(bad)).toBe(false);
    expect(rule.whyNot(bad)).toEqual(['Too long: 30 min', 'No tags']);
  });

  it('or needs one part, and lists all reasons only when every part fails', () => {
    const { short, published, tagged } = rules();
    const rule = or(short, tagged);
    expect(rule.isSatisfiedBy(lesson({ minutes: 30 }))).toBe(true);
    expect(rule.whyNot(lesson({ minutes: 30 }))).toEqual([]);
    expect(rule.isSatisfiedBy(lesson({ minutes: 30, tags: [] }))).toBe(false);
    expect(rule.whyNot(lesson({ minutes: 30, tags: [] }))).toEqual(['Too long: 30 min', 'No tags']);
  });

  it('not turns a specification around and uses its own reason', () => {
    const { short, published, tagged } = rules();
    const draft = not(published, 'Already published');
    expect(draft.isSatisfiedBy(lesson({ published: false }))).toBe(true);
    expect(draft.whyNot(lesson({ published: false }))).toEqual([]);
    expect(draft.isSatisfiedBy(lesson())).toBe(false);
    expect(draft.whyNot(lesson())).toEqual(['Already published']);
  });

  it('parts nest and can be reused in several rules', () => {
    const { short, published, tagged } = rules();
    const readyForCatalog = and(published, or(short, tagged));
    const readyForDraftReview = and(not(published, 'Already published'), short);
    const longUntagged = lesson({ minutes: 50, tags: [] });
    expect(readyForCatalog.whyNot(longUntagged)).toEqual(['Too long: 50 min', 'No tags']);
    expect(readyForDraftReview.whyNot(longUntagged)).toEqual(['Already published', 'Too long: 50 min']);
    expect(readyForCatalog.isSatisfiedBy(lesson())).toBe(true);
  });

  it('decide turns a specification into a decision with reasons', () => {
    const { short, published, tagged } = rules();
    expect(decide(and(short, published), lesson())).toEqual({ allowed: true });
    expect(decide(and(short, published), lesson({ published: false }))).toEqual({
      allowed: false,
      reasons: ['Not published'],
    });
  });
});
