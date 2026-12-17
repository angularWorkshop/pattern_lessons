import type { CertificateIssuer, Clock, CompleteExercise, ProgressStore } from './ports';

// TODO: the "complete an exercise" scenario: load progress, apply the domain rules,
// save, and issue a certificate when the course is finished.
export function createCompleteExercise(deps: {
  progress: ProgressStore;
  certificates: CertificateIssuer;
  clock: Clock;
}): CompleteExercise {
  throw new Error(`Not implemented: createCompleteExercise (${Object.keys(deps).join(', ')})`);
}
