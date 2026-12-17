// The filter language as a tree. parseFilter builds it from text, evaluate runs it.
export type Field = 'tag' | 'level' | 'hours';

export type Operator = '=' | '!=' | '<' | '>';

export type Filter =
  | { kind: 'compare'; field: Field; op: Operator; value: string | number }
  | { kind: 'not'; operand: Filter }
  | { kind: 'and'; left: Filter; right: Filter }
  | { kind: 'or'; left: Filter; right: Filter };

// What value each field takes. Only number fields can be used with < and >.
export const FIELD_TYPES: Record<Field, 'string' | 'number'> = {
  tag: 'string',
  level: 'string',
  hours: 'number',
};
