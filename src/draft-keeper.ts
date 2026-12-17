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

export function createDraftKeeper({
  form,
  storage,
  key,
  now,
  maxAgeMs = DRAFT_MAX_AGE_MS,
}: DraftKeeperOptions): DraftKeeper {
  let checkpoint: FormMemento | null = null;

  const isDirty = (): boolean =>
    checkpoint !== null && JSON.stringify(form.values()) !== JSON.stringify(checkpoint.values);

  const read = (): FormMemento | null => {
    const raw = storage.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as FormMemento;
    } catch {
      return null;
    }
  };

  return {
    begin() {
      checkpoint = form.snapshot(now());
    },

    isDirty,

    autosave() {
      if (isDirty()) storage.setItem(key, JSON.stringify(form.snapshot(now())));
    },

    cancel() {
      if (!checkpoint) return false;
      form.restore(checkpoint);
      storage.removeItem(key);
      return true;
    },

    commit() {
      checkpoint = form.snapshot(now());
      storage.removeItem(key);
    },

    recover() {
      if (storage.getItem(key) === null) return false;
      const draft = read();
      if (!draft || now() - draft.savedAt > maxAgeMs) {
        storage.removeItem(key);
        return false;
      }
      const opened = checkpoint ?? form.snapshot(now());
      try {
        form.restore(draft);
      } catch {
        storage.removeItem(key);
        return false;
      }
      checkpoint = opened;
      return true;
    },
  };
}
