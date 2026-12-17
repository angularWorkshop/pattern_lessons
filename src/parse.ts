import type { Filter } from './filter.js';
import { tokenize } from './tokens.js';

// Grammar, from the loosest operator to the tightest:
//   or      := and ("OR" and)*
//   and     := not ("AND" not)*
//   not     := "NOT" not | primary
//   primary := "(" or ")" | field operator value

// TODO: turn the filter text into a Filter tree, following the grammar above.
// Every mistake in the text must be reported here, before any course is checked.
export function parseFilter(source: string): Filter {
  const tokens = tokenize(source);
  throw new Error('Not implemented: parseFilter');
}
