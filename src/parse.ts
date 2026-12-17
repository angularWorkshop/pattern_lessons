import { FIELD_TYPES, type Field, type Filter } from './filter.js';
import { tokenize, type Token } from './tokens.js';

// Grammar, from the loosest operator to the tightest:
//   or      := and ("OR" and)*
//   and     := not ("AND" not)*
//   not     := "NOT" not | primary
//   primary := "(" or ")" | field operator value
export function parseFilter(source: string): Filter {
  const tokens = tokenize(source);
  let index = 0;

  const peek = (): Token | undefined => tokens[index];

  const next = (): Token => {
    const token = tokens[index];
    if (!token) throw new Error('Unexpected end of filter');
    index += 1;
    return token;
  };

  const unexpected = (token: Token): Error => new Error(`Unexpected ${token.text} at ${token.pos}`);

  const isKeyword = (word: string): boolean => {
    const token = peek();
    return token?.kind === 'word' && token.text === word;
  };

  const parseOr = (): Filter => {
    let left = parseAnd();
    while (isKeyword('OR')) {
      next();
      left = { kind: 'or', left, right: parseAnd() };
    }
    return left;
  };

  const parseAnd = (): Filter => {
    let left = parseNot();
    while (isKeyword('AND')) {
      next();
      left = { kind: 'and', left, right: parseNot() };
    }
    return left;
  };

  const parseNot = (): Filter => {
    if (isKeyword('NOT')) {
      next();
      return { kind: 'not', operand: parseNot() };
    }
    return parsePrimary();
  };

  const parsePrimary = (): Filter => {
    const token = next();
    if (token.kind === '(') {
      const inner = parseOr();
      const close = next();
      if (close.kind !== ')') throw unexpected(close);
      return inner;
    }
    if (token.kind !== 'word') throw unexpected(token);
    if (!(token.text in FIELD_TYPES)) throw new Error(`Unknown field "${token.text}" at ${token.pos}`);
    const field = token.text as Field;

    const op = next();
    if (op.kind !== 'op') throw unexpected(op);
    if ((op.text === '<' || op.text === '>') && FIELD_TYPES[field] !== 'number') {
      throw new Error(`Operator "${op.text}" needs a number field at ${op.pos}`);
    }

    const value = next();
    if (value.kind !== 'string' && value.kind !== 'number') throw unexpected(value);
    if (value.kind !== FIELD_TYPES[field]) {
      throw new Error(`Field ${field} needs a ${FIELD_TYPES[field]} value at ${value.pos}`);
    }
    return { kind: 'compare', field, op: op.text, value: value.value };
  };

  const filter = parseOr();
  const rest = peek();
  if (rest) throw unexpected(rest);
  return filter;
}
