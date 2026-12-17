import type { Decision, Rule } from './rule.js';
import type { FactRegistry, Student } from './student.js';

// TODO: decide whether the student passes the rule and collect the messages of what failed.
export function checkRule(rule: Rule, student: Student, facts: FactRegistry): Decision {
  throw new Error('Not implemented: checkRule');
}

// TODO: a ready check for one stored rule, to call for any number of students.
export function createAccessCheck(source: string, facts: FactRegistry): (student: Student) => Decision {
  throw new Error('Not implemented: createAccessCheck');
}
