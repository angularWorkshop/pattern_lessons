import type { Rule } from './rule.js';
import type { FactRegistry } from './student.js';

// TODO: read the JSON text and turn it into a Rule tree.
// Anything that is not a valid rule (shape, fact name, operator, value) must be refused here,
// with the path to the broken part. Nothing in the text may ever run as code.
export function parseRule(source: string, facts: FactRegistry): Rule {
  throw new Error('Not implemented: parseRule');
}
