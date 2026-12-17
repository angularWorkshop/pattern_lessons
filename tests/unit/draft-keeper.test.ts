import { createDraftKeeper } from '../../src/draft-keeper.js';
import { MemoryStorage, type ProfileValues } from '../../src/profile.js';
import { ProfileForm } from '../../src/profile-form.js';

const HOUR = 60 * 60 * 1000;
const KEY = 'draft:profile:u1';

const profile = (): ProfileValues => ({
  name: 'Anna',
  bio: 'Frontend developer',
  links: ['https://github.com/anna'],
  notify: { email: true, push: false },
});

// A page with the form: the same storage survives a reload, the form and the keeper do not.
function openPage(storage = new MemoryStorage(), clock = { time: 1000 }) {
  const form = new ProfileForm(profile());
  const keeper = createDraftKeeper({ form, storage, key: KEY, now: () => clock.time });
  return { form, keeper, storage, clock };
}

describe('createDraftKeeper', () => {
  it('isDirty is false right after begin, true after an edit and false again when the edit is undone by hand', () => {
    const { form, keeper } = openPage();

    expect(keeper.isDirty()).toBe(false);
    keeper.begin();
    expect(keeper.isDirty()).toBe(false);
    form.setName('Anya');
    expect(keeper.isDirty()).toBe(true);
    form.setName('Anna');
    expect(keeper.isDirty()).toBe(false);
  });

  it('cancel brings back the values from begin, removes the stored draft and returns true', () => {
    const { form, keeper, storage } = openPage();
    keeper.begin();
    form.setBio('Changed');
    form.addLink('https://anna.dev');
    keeper.autosave();

    expect(keeper.cancel()).toBe(true);
    expect(form.values()).toEqual(profile());
    expect(storage.getItem(KEY)).toBeNull();
    expect(keeper.isDirty()).toBe(false);
  });

  it('cancel can be used again after more edits', () => {
    const { form, keeper } = openPage();
    keeper.begin();
    form.setName('One');
    keeper.cancel();
    form.addLink('https://anna.dev');
    form.setNotify('push', true);

    expect(keeper.cancel()).toBe(true);
    expect(form.values()).toEqual(profile());
  });

  it('cancel before begin returns false and changes nothing', () => {
    const { form, keeper } = openPage();
    form.setName('Anya');

    expect(keeper.cancel()).toBe(false);
    expect(form.values().name).toBe('Anya');
  });

  it('autosave writes the snapshot as JSON under the key, and only when the form is dirty', () => {
    const { form, keeper, storage, clock } = openPage();
    const setItem = vi.spyOn(storage, 'setItem');
    keeper.begin();

    keeper.autosave();
    expect(setItem).not.toHaveBeenCalled();

    form.setName('Anya');
    clock.time = 2000;
    keeper.autosave();
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.getItem(KEY) ?? '')).toEqual({
      version: 1,
      savedAt: 2000,
      values: { ...profile(), name: 'Anya' },
    });
  });

  it('recover after a reload puts the stored draft into the new form', () => {
    const first = openPage();
    first.keeper.begin();
    first.form.setBio('Draft text');
    first.form.addLink('https://anna.dev');
    first.keeper.autosave();

    const second = openPage(first.storage, first.clock);
    expect(second.keeper.recover()).toBe(true);
    expect(second.form.values()).toEqual({ ...profile(), bio: 'Draft text', links: ['https://github.com/anna', 'https://anna.dev'] });
    expect(second.keeper.isDirty()).toBe(true);
  });

  it('cancel after recover goes back to the values the page opened with', () => {
    const first = openPage();
    first.keeper.begin();
    first.form.setName('Draft name');
    first.keeper.autosave();

    const second = openPage(first.storage, first.clock);
    second.keeper.recover();
    expect(second.keeper.cancel()).toBe(true);
    expect(second.form.values()).toEqual(profile());
    expect(second.storage.getItem(KEY)).toBeNull();
  });

  it('recover returns false when nothing is stored', () => {
    const { form, keeper } = openPage();

    expect(keeper.recover()).toBe(false);
    expect(form.values()).toEqual(profile());
  });

  it('recover drops a draft older than 24 hours', () => {
    const first = openPage();
    first.keeper.begin();
    first.form.setName('Old draft');
    first.keeper.autosave();

    first.clock.time += 24 * HOUR;
    const fresh = openPage(first.storage, first.clock);
    expect(fresh.keeper.recover()).toBe(true);

    first.clock.time += 1;
    const stale = openPage(first.storage, first.clock);
    expect(stale.keeper.recover()).toBe(false);
    expect(stale.form.values()).toEqual(profile());
    expect(stale.storage.getItem(KEY)).toBeNull();
  });

  it('recover drops broken JSON and snapshots of another version', () => {
    const storage = new MemoryStorage();
    storage.setItem(KEY, '{"version":1,');
    const broken = openPage(storage);
    expect(broken.keeper.recover()).toBe(false);
    expect(storage.getItem(KEY)).toBeNull();

    storage.setItem(KEY, JSON.stringify({ version: 2, savedAt: 1000, values: { ...profile(), name: 'New format' } }));
    const other = openPage(storage);
    expect(other.keeper.recover()).toBe(false);
    expect(other.form.values()).toEqual(profile());
    expect(storage.getItem(KEY)).toBeNull();
  });

  it('commit makes the current values the new point for cancel and clears the draft', () => {
    const { form, keeper, storage } = openPage();
    keeper.begin();
    form.setName('Saved name');
    keeper.autosave();
    keeper.commit();

    expect(storage.getItem(KEY)).toBeNull();
    expect(keeper.isDirty()).toBe(false);
    form.setBio('Not saved');
    keeper.cancel();
    expect(form.values()).toEqual({ ...profile(), name: 'Saved name' });
  });
});
