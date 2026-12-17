import { parseRule } from '../../src/parse-rule.js';
import { checkRule } from '../../src/rule-engine.js';
import { capstoneFacts, capstoneRule, type Student } from '../../src/student.js';

const condition = (fields: Record<string, unknown>) =>
  JSON.stringify({ fact: 'plan', op: '=', value: 'pro', message: 'm', ...fields });

describe('parseRule', () => {
  it('turns the stored capstone rule into a tree', () => {
    expect(parseRule(capstoneRule, capstoneFacts)).toEqual(JSON.parse(capstoneRule));
  });

  it('rejects text that is not JSON', () => {
    expect(() => parseRule('progressPercent >= 80', capstoneFacts)).toThrow('Rule is not valid JSON');
    expect(() => parseRule('', capstoneFacts)).toThrow('Rule is not valid JSON');
  });

  it('rejects a rule of the wrong shape, with the path to it', () => {
    expect(() => parseRule('null', capstoneFacts)).toThrow('Invalid rule at rule');
    expect(() => parseRule('[]', capstoneFacts)).toThrow('Invalid rule at rule');
    expect(() => parseRule('{"all": [{"any": [{}]}]}', capstoneFacts)).toThrow('Invalid rule at rule.all[0].any[0]');
    expect(() => parseRule('{"fact": "plan", "op": "=", "value": "pro"}', capstoneFacts)).toThrow('Invalid rule at rule');
  });

  it('accepts only facts from the registry, even names every object has', () => {
    const source = JSON.stringify({ all: [JSON.parse(condition({})), JSON.parse(condition({ fact: 'score' }))] });
    expect(() => parseRule(source, capstoneFacts)).toThrow('Unknown fact "score" at rule.all[1]');
    for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(() => parseRule(condition({ fact: name }), capstoneFacts)).toThrow(`Unknown fact "${name}" at rule`);
    }
  });

  it('accepts only known operators', () => {
    expect(() => parseRule(`{"any": [${condition({ op: '==' })}]}`, capstoneFacts)).toThrow('Unknown operator "==" at rule.any[0]');
    expect(() => parseRule(condition({ op: 'includes' }), capstoneFacts)).toThrow('Unknown operator "includes" at rule');
  });

  it('checks that the value fits the operator', () => {
    expect(() => parseRule(condition({ op: 'in', value: 'pro' }), capstoneFacts)).toThrow('Invalid value at rule');
    expect(() => parseRule(condition({ op: 'in', value: ['pro', 1] }), capstoneFacts)).toThrow('Invalid value at rule');
    expect(() => parseRule(condition({ op: '>=', value: '80' }), capstoneFacts)).toThrow('Invalid value at rule');
    expect(() => parseRule(condition({ value: { pro: true } }), capstoneFacts)).toThrow('Invalid value at rule');
    expect(() => parseRule(condition({ value: null }), capstoneFacts)).toThrow('Invalid value at rule');
  });

  it('keeps code inside a rule as plain data and never runs it', () => {
    const evalSpy = vi.spyOn(globalThis, 'eval');
    const source = condition({ value: 'globalThis.hacked = true', message: '(() => { globalThis.hacked = true })()' });
    const rule = parseRule(source, capstoneFacts);
    const student: Student = { id: 's', plan: 'pro', completedExercises: 1, totalExercises: 1, mentorApproved: false };
    expect(checkRule(rule, student, capstoneFacts)).toEqual({
      allowed: false,
      reasons: ['(() => { globalThis.hacked = true })()'],
    });
    expect('hacked' in globalThis).toBe(false);
    expect(evalSpy).not.toHaveBeenCalled();
    evalSpy.mockRestore();
  });
});
