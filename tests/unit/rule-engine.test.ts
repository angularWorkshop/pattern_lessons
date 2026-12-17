import type { Decision, Rule } from '../../src/rule.js';
import { checkRule, createAccessCheck } from '../../src/rule-engine.js';
import { capstoneFacts, capstoneRule, type FactRegistry, type Student } from '../../src/student.js';

const student = (fields: Partial<Student> = {}): Student => ({
  id: 's1',
  plan: 'pro',
  completedExercises: 45,
  totalExercises: 50,
  mentorApproved: false,
  ...fields,
});

const PROGRESS = 'Finish at least 80% of the course';
const PLAN = 'The capstone is part of the Pro and Team plans';
const MENTOR = 'Ask your mentor to approve the capstone';

describe('createAccessCheck with the capstone rule', () => {
  let canOpen: (s: Student) => Decision;
  beforeEach(() => {
    canOpen = createAccessCheck(capstoneRule, capstoneFacts);
  });

  it('lets in a student who meets the rule', () => {
    expect(canOpen(student())).toEqual({ allowed: true, reasons: [] });
    expect(canOpen(student({ plan: 'free', mentorApproved: true, completedExercises: 40 }))).toEqual({ allowed: true, reasons: [] });
  });

  it('lists every failed condition of all, in rule order', () => {
    expect(canOpen(student({ plan: 'free', completedExercises: 10 }))).toEqual({
      allowed: false,
      reasons: [PROGRESS, PLAN, MENTOR],
    });
    expect(canOpen(student({ completedExercises: 39 }))).toEqual({ allowed: false, reasons: [PROGRESS] });
  });

  it('gives the reasons of every branch of any only when no branch passes', () => {
    expect(canOpen(student({ plan: 'free' }))).toEqual({ allowed: false, reasons: [PLAN, MENTOR] });
    expect(canOpen(student({ plan: 'team' }))).toEqual({ allowed: true, reasons: [] });
  });

  it('parses the rule once, when the check is created', () => {
    expect(() => createAccessCheck('{"fact": "score"}', capstoneFacts)).toThrow('Invalid rule at rule');
    expect(() => createAccessCheck('{"all": [{"fact": "score", "op": "=", "value": 1, "message": "m"}]}', capstoneFacts)).toThrow(
      'Unknown fact "score" at rule.all[0]',
    );
  });
});

describe('checkRule', () => {
  const facts: FactRegistry = {
    plan: (s) => s.plan,
    progress: (s) => s.completedExercises,
    approved: (s) => s.mentorApproved,
    cohort: () => '50',
  };
  const is = (fact: string, op: '=' | '!=' | '>=' | '<=' | 'in', value: string | number | boolean | string[]): Rule => ({
    fact,
    op,
    value,
    message: `${fact} ${op}`,
  });
  const allowed = (rule: Rule, s: Student = student()) => checkRule(rule, s, facts).allowed;

  it('compares facts with every operator and never treats strings as numbers', () => {
    expect(allowed(is('plan', '=', 'pro'))).toBe(true);
    expect(allowed(is('plan', '!=', 'pro'))).toBe(false);
    expect(allowed(is('approved', '=', false))).toBe(true);
    expect(allowed(is('progress', '>=', 45))).toBe(true);
    expect(allowed(is('progress', '>=', 46))).toBe(false);
    expect(allowed(is('progress', '<=', 45))).toBe(true);
    expect(allowed(is('progress', '<=', 44))).toBe(false);
    expect(allowed(is('plan', 'in', ['team', 'pro']))).toBe(true);
    expect(allowed(is('plan', 'in', ['team']))).toBe(false);
    expect(allowed(is('plan', '>=', 0))).toBe(false);
    expect(allowed(is('progress', '=', '45' as unknown as number))).toBe(false);
    expect(allowed(is('progress', 'in', ['45']))).toBe(false);
    expect(allowed(is('cohort', '>=', 10))).toBe(false);
    expect(allowed(is('cohort', '<=', 100))).toBe(false);
  });

  it('computes each fact at most once per check and only when a condition needs it', () => {
    const plan = vi.fn((s: Student) => s.plan);
    const progress = vi.fn((s: Student) => s.completedExercises);
    const spied: FactRegistry = { plan, progress };
    const rule: Rule = { all: [is('plan', '!=', 'free'), { any: [is('plan', '=', 'team'), is('plan', '=', 'pro')] }] };
    checkRule(rule, student(), spied);
    checkRule(rule, student({ plan: 'team' }), spied);
    expect(plan).toHaveBeenCalledTimes(2);
    expect(plan).toHaveBeenNthCalledWith(2, expect.objectContaining({ plan: 'team' }));
    expect(progress).not.toHaveBeenCalled();
  });

  it('refuses a fact that is not in the registry, even in a tree built by hand', () => {
    expect(() => checkRule(is('constructor', '=', 'x'), student(), facts)).toThrow('Unknown fact "constructor"');
    expect(() => checkRule(is('score', '=', 1), student(), facts)).toThrow('Unknown fact "score"');
  });

  it('treats empty all as allowed and empty any as denied without reasons', () => {
    expect(checkRule({ all: [] }, student(), facts)).toEqual({ allowed: true, reasons: [] });
    expect(checkRule({ any: [] }, student(), facts)).toEqual({ allowed: false, reasons: [] });
    expect(checkRule({ all: [is('plan', '=', 'pro'), { any: [] }] }, student(), facts)).toEqual({ allowed: false, reasons: [] });
  });
});
