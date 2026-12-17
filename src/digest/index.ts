import { formatDigest as legacyFormatDigest } from '../legacy-digest';
import { formatEnglishDigest } from './en-digest';
import { createDigestRouter } from './router';

export const digestRouter = createDigestRouter(
  [{ name: 'english', matches: (input) => input.locale === 'en', format: formatEnglishDigest }],
  legacyFormatDigest,
);

export const formatDigest = digestRouter.format;
