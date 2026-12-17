// An access rule arrives from the admin panel as JSON text.
// A condition compares one fact about the student with a value; message is shown when it fails.
export type Operator = '=' | '!=' | '>=' | '<=' | 'in';

export type FactValue = string | number | boolean;

export type Condition = {
  fact: string;
  op: Operator;
  value: FactValue | string[];
  message: string;
};

export type Rule = { all: Rule[] } | { any: Rule[] } | Condition;

export interface Decision {
  allowed: boolean;
  reasons: string[];
}

export const OPERATORS: Operator[] = ['=', '!=', '>=', '<=', 'in'];
