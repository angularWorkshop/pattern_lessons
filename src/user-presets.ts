import type { UserPresets } from './test-user.js';

// TODO: a set of user presets (prototypes). A test gets a user by preset name
// and may change it freely: the preset, other users and the objects passed in stay as they were.
// Every call of createUserPresets() starts its own set, with its own numbering.
export function createUserPresets(): UserPresets {
  throw new Error('Not implemented: createUserPresets');
}
