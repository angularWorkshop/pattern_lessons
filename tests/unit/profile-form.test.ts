import type { ProfileValues } from '../../src/profile.js';
import { ProfileForm } from '../../src/profile-form.js';

const profile = (): ProfileValues => ({
  name: 'Anna',
  bio: 'Frontend developer',
  links: ['https://github.com/anna'],
  notify: { email: true, push: false },
});

describe('ProfileForm snapshots', () => {
  it('snapshot holds version 1, the given time and a deep copy of the values', () => {
    const form = new ProfileForm(profile());

    const memento = form.snapshot(500);
    form.addLink('https://anna.dev');
    form.setNotify('push', true);

    expect(memento).toEqual({ version: 1, savedAt: 500, values: profile() });
  });

  it('restore brings the values back, and later edits do not change the snapshot', () => {
    const form = new ProfileForm(profile());
    const memento = form.snapshot(0);

    form.setName('Anya');
    form.removeLink('https://github.com/anna');
    form.restore(memento);
    expect(form.values()).toEqual(profile());

    form.addLink('https://anna.dev');
    form.setNotify('email', false);
    form.restore(memento);
    expect(form.values()).toEqual(profile());
  });

  it('a snapshot that went through JSON restores the same values', () => {
    const form = new ProfileForm(profile());
    const stored = JSON.stringify(form.snapshot(0));

    form.setBio('');
    form.restore(JSON.parse(stored));
    expect(form.values()).toEqual(profile());
  });

  it('restore rejects a snapshot of another version and keeps the values', () => {
    const form = new ProfileForm(profile());
    form.setName('Anya');

    expect(() => form.restore({ version: 2, savedAt: 0, values: profile() })).toThrow('Unsupported draft version: 2');
    expect(form.values().name).toBe('Anya');
  });
});
