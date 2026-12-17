import { DRAFT_MAX_AGE_MS, type FormMemento, type KeyValueStorage } from './profile.js';
import type { ProfileForm } from './profile-form.js';

export interface DraftKeeperOptions {
  form: ProfileForm;
  storage: KeyValueStorage;
  key: string;
  now: () => number;
  maxAgeMs?: number;
}

export interface DraftKeeper {
  begin(): void;
  isDirty(): boolean;
  autosave(): void;
  cancel(): boolean;
  commit(): void;
  recover(): boolean;
}

// TODO: keep the form's snapshots. "Cancel" returns the form to where editing started,
// a draft in storage survives a page reload, and an old or broken draft is thrown away.
export function createDraftKeeper({
  form,
  storage,
  key,
  now,
  maxAgeMs = DRAFT_MAX_AGE_MS,
}: DraftKeeperOptions): DraftKeeper {
  throw new Error('Not implemented: createDraftKeeper');
}
