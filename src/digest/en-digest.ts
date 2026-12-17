import type { DigestInput } from '../digest';

// TODO: the English email written from scratch: the same text as legacy prints for locale 'en',
// without calling or copying the legacy function.
export function formatEnglishDigest(input: DigestInput): string {
  throw new Error(`Not implemented: formatEnglishDigest (${input.learnerName})`);
}
