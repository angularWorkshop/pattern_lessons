import { formatDigest as legacyFormatDigest } from '../legacy-digest';
import { createDigestRouter } from './router';

// TODO: add the English route.
export const digestRouter = createDigestRouter([], legacyFormatDigest);

export const formatDigest = digestRouter.format;
