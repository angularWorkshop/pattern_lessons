import { parseRule } from './parse-rule.js';
import type { Condition, Decision, FactValue, Rule } from './rule.js';
import type { FactRegistry, Student } from './student.js';

function compare(condition: Condition, actual: FactValue): boolean {
  const { op, value } = condition;
  switch (op) {
    case '=':
      return actual === value;
    case '!=':
      return actual !== value;
    case '>=':
      return typeof actual === 'number' && typeof value === 'number' && actual >= value;
    case '<=':
      return typeof actual === 'number' && typeof value === 'number' && actual <= value;
    case 'in':
      return typeof actual === 'string' && Array.isArray(value) && value.includes(actual);
  }
}

export function checkRule(rule: Rule, student: Student, facts: FactRegistry): Decision {
  const known = new Map<string, FactValue>();
  const factOf = (name: string): FactValue => {
    if (!known.has(name)) {
      const compute = Object.hasOwn(facts, name) ? facts[name] : undefined;
      if (!compute) throw new Error(`Unknown fact "${name}"`);
      known.set(name, compute(student));
    }
    return known.get(name) as FactValue;
  };

  const run = (node: Rule): Decision => {
    if ('all' in node) {
      const results = node.all.map(run);
      return { allowed: results.every((result) => result.allowed), reasons: results.flatMap((result) => result.reasons) };
    }
    if ('any' in node) {
      const results = node.any.map(run);
      if (results.some((result) => result.allowed)) return { allowed: true, reasons: [] };
      return { allowed: false, reasons: results.flatMap((result) => result.reasons) };
    }
    return compare(node, factOf(node.fact)) ? { allowed: true, reasons: [] } : { allowed: false, reasons: [node.message] };
  };

  return run(rule);
}

export function createAccessCheck(source: string, facts: FactRegistry): (student: Student) => Decision {
  const rule = parseRule(source, facts);
  return (student) => checkRule(rule, student, facts);
}
