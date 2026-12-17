import { OPERATORS, type Condition, type Operator, type Rule } from './rule.js';
import type { FactRegistry } from './student.js';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isScalar(value: unknown): boolean {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function validValue(op: Operator, value: unknown): boolean {
  if (op === 'in') return Array.isArray(value) && value.every((item) => typeof item === 'string');
  if (op === '>=' || op === '<=') return typeof value === 'number';
  return isScalar(value);
}

function toRule(input: unknown, path: string, facts: FactRegistry): Rule {
  if (!isObject(input)) throw new Error(`Invalid rule at ${path}`);
  if (Array.isArray(input.all)) {
    return { all: input.all.map((child, i) => toRule(child, `${path}.all[${i}]`, facts)) };
  }
  if (Array.isArray(input.any)) {
    return { any: input.any.map((child, i) => toRule(child, `${path}.any[${i}]`, facts)) };
  }
  const { fact, op, value, message } = input;
  if (typeof fact !== 'string' || typeof op !== 'string' || typeof message !== 'string' || value === undefined) {
    throw new Error(`Invalid rule at ${path}`);
  }
  if (!Object.hasOwn(facts, fact)) throw new Error(`Unknown fact "${fact}" at ${path}`);
  const operator = OPERATORS.find((candidate) => candidate === op);
  if (!operator) throw new Error(`Unknown operator "${op}" at ${path}`);
  if (!validValue(operator, value)) throw new Error(`Invalid value at ${path}`);
  return { fact, op: operator, value: value as Condition['value'], message };
}

export function parseRule(source: string, facts: FactRegistry): Rule {
  let input: unknown;
  try {
    input = JSON.parse(source);
  } catch {
    throw new Error('Rule is not valid JSON');
  }
  return toRule(input, 'rule', facts);
}
