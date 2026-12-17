import type { Operator } from './filter.js';

// pos is the index of the first character of the token in the filter text.
// text is the token exactly as written, quotes included.
export type Token =
  | { kind: 'word'; text: string; pos: number }
  | { kind: 'string'; text: string; value: string; pos: number }
  | { kind: 'number'; text: string; value: number; pos: number }
  | { kind: 'op'; text: Operator; pos: number }
  | { kind: '('; text: '('; pos: number }
  | { kind: ')'; text: ')'; pos: number };

const OPERATORS: Operator[] = ['!=', '=', '<', '>'];

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const char = source.charAt(i);
    if (/\s/.test(char)) {
      i += 1;
      continue;
    }
    if (char === '(' || char === ')') {
      tokens.push(char === '(' ? { kind: '(', text: '(', pos: i } : { kind: ')', text: ')', pos: i });
      i += 1;
      continue;
    }
    const op = OPERATORS.find((candidate) => source.startsWith(candidate, i));
    if (op) {
      tokens.push({ kind: 'op', text: op, pos: i });
      i += op.length;
      continue;
    }
    if (char === '"') {
      const end = source.indexOf('"', i + 1);
      if (end === -1) throw new Error(`Unclosed string at ${i}`);
      tokens.push({ kind: 'string', text: source.slice(i, end + 1), value: source.slice(i + 1, end), pos: i });
      i = end + 1;
      continue;
    }
    const number = /^\d+(\.\d+)?/.exec(source.slice(i));
    if (number) {
      tokens.push({ kind: 'number', text: number[0], value: Number(number[0]), pos: i });
      i += number[0].length;
      continue;
    }
    const word = /^[A-Za-z_][\w-]*/.exec(source.slice(i));
    if (word) {
      tokens.push({ kind: 'word', text: word[0], pos: i });
      i += word[0].length;
      continue;
    }
    throw new Error(`Unexpected character "${char}" at ${i}`);
  }
  return tokens;
}
