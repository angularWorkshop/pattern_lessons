import { defaultPresets } from '../../src/presets.js';
import type { UserPrototype } from '../../src/test-user.js';
import { createUserPresets } from '../../src/user-presets.js';

function guest(): UserPrototype {
  return {
    name: 'Guest',
    roles: ['student'],
    createdAt: new Date('2026-01-10T12:00:00Z'),
    subscription: { plan: 'monthly', renewsAt: new Date('2026-02-10T12:00:00Z') },
    settings: { locale: 'ru', notifications: { email: true, push: false } },
    progress: [{ courseId: 'ts', completedLessons: ['T01-E01'] }],
  };
}

describe('user presets: create', () => {
  it('a user gets the preset fields, an id and an email', () => {
    const user = defaultPresets().create('student');

    expect(user).toEqual({
      id: 'student-1',
      email: 'student-1@test.edutec.dev',
      name: 'Test Student',
      roles: ['student'],
      createdAt: new Date('2026-09-01T09:00:00Z'),
      subscription: null,
      settings: { locale: 'en', notifications: { email: true, push: false } },
      progress: [{ courseId: 'patterns', completedLessons: ['T01-E01'] }],
    });
  });

  it('numbers go up per preset and start from 1 in every set of presets', () => {
    const presets = defaultPresets();

    expect(presets.create('student').id).toBe('student-1');
    expect(presets.create('student').id).toBe('student-2');
    expect(presets.create('mentor').email).toBe('mentor-1@test.edutec.dev');
    expect(presets.create('student').email).toBe('student-3@test.edutec.dev');
    expect(defaultPresets().create('student').id).toBe('student-1');
  });

  it('changing one user does not reach the preset or another user', () => {
    const presets = defaultPresets();
    const first = presets.create('student');
    const second = presets.create('student');

    first.roles.push('admin');
    first.progress[0]?.completedLessons.push('T01-E02');
    first.settings.notifications.push = true;
    first.createdAt.setUTCFullYear(2030);

    const third = presets.create('student');
    for (const user of [second, third]) {
      expect(user.roles).toEqual(['student']);
      expect(user.progress).toEqual([{ courseId: 'patterns', completedLessons: ['T01-E01'] }]);
      expect(user.settings.notifications.push).toBe(false);
      expect(user.createdAt.toISOString()).toBe('2026-09-01T09:00:00.000Z');
    }
  });

  it('register keeps its own copy: changing the source object later changes nothing', () => {
    const presets = createUserPresets();
    const source = guest();
    presets.register('guest', source);

    source.name = 'Changed';
    source.roles.push('admin');
    source.settings.notifications.email = false;
    source.subscription?.renewsAt.setUTCFullYear(2030);

    const user = presets.create('guest');
    expect(user.name).toBe('Guest');
    expect(user.roles).toEqual(['student']);
    expect(user.settings.notifications.email).toBe(true);
    expect(user.subscription?.renewsAt.toISOString()).toBe('2026-02-10T12:00:00.000Z');
  });

  it('a Date in a user is a real Date, not a string', () => {
    const user = defaultPresets().create('premium-student');

    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user.subscription?.renewsAt).toBeInstanceOf(Date);
    expect(user.subscription?.renewsAt.getUTCFullYear()).toBe(2027);
  });
});

describe('user presets: overrides', () => {
  it('settings are merged field by field, other fields are replaced', () => {
    const user = defaultPresets().create('student', {
      name: 'Ann',
      roles: ['student', 'mentor'],
      settings: { notifications: { push: true } },
      progress: [],
    });

    expect(user.name).toBe('Ann');
    expect(user.roles).toEqual(['student', 'mentor']);
    expect(user.settings).toEqual({ locale: 'en', notifications: { email: true, push: true } });
    expect(user.progress).toEqual([]);
    expect(user.createdAt.toISOString()).toBe('2026-09-01T09:00:00.000Z');

    const other = defaultPresets().create('premium-student', { settings: { locale: 'ru' }, subscription: null });
    expect(other.settings).toEqual({ locale: 'ru', notifications: { email: true, push: false } });
    expect(other.subscription).toBeNull();
  });

  it('id and email can be given; the number still goes up', () => {
    const presets = defaultPresets();

    const user = presets.create('admin', { id: 'root', email: 'root@edutec.dev' });
    expect(user.id).toBe('root');
    expect(user.email).toBe('root@edutec.dev');
    expect(presets.create('admin').id).toBe('admin-2');
  });

  it('overrides are copied: changing them after create does not change the user or the preset', () => {
    const presets = defaultPresets();
    const roles: ('student' | 'mentor')[] = ['mentor'];
    const settings = { notifications: { push: true } };
    const user = presets.create('student', { roles, settings });

    roles.push('student');
    settings.notifications.push = false;

    expect(user.roles).toEqual(['mentor']);
    expect(user.settings.notifications.push).toBe(true);
    expect(presets.create('student').roles).toEqual(['student']);
    expect(presets.create('student').settings.notifications.push).toBe(false);
  });
});

describe('user presets: extend, names, errors', () => {
  it('extend makes a preset from another one, the base preset stays as it was', () => {
    const presets = defaultPresets();

    const premium = presets.create('premium-student');
    expect(premium.id).toBe('premium-student-1');
    expect(premium.name).toBe('Premium Student');
    expect(premium.roles).toEqual(['student']);
    expect(premium.progress).toEqual([{ courseId: 'patterns', completedLessons: ['T01-E01'] }]);

    premium.progress[0]?.completedLessons.push('T02-E01');
    premium.settings.notifications.push = true;

    const student = presets.create('student');
    expect(student.name).toBe('Test Student');
    expect(student.subscription).toBeNull();
    expect(student.progress).toEqual([{ courseId: 'patterns', completedLessons: ['T01-E01'] }]);
    expect(student.settings.notifications.push).toBe(false);
    expect(presets.create('premium-student').progress[0]?.completedLessons).toEqual(['T01-E01']);
  });

  it('a preset extended from a registered one does not change when the source object changes', () => {
    const presets = createUserPresets();
    const source = guest();
    presets.register('guest', source);
    presets.extend('guest-en', 'guest', { settings: { locale: 'en' } });

    source.progress[0]?.completedLessons.push('T09-E09');

    expect(presets.create('guest-en').settings).toEqual({ locale: 'en', notifications: { email: true, push: false } });
    expect(presets.create('guest-en').progress).toEqual([{ courseId: 'ts', completedLessons: ['T01-E01'] }]);
  });

  it('names lists presets in the order they were added', () => {
    expect(defaultPresets().names()).toEqual(['student', 'mentor', 'admin', 'premium-student']);
    expect(createUserPresets().names()).toEqual([]);
  });

  it('an unknown or repeated preset name is an error', () => {
    const presets = defaultPresets();

    expect(() => presets.create('ghost')).toThrow('Unknown preset "ghost"');
    expect(() => presets.extend('ghost-pro', 'ghost', {})).toThrow('Unknown preset "ghost"');
    expect(() => presets.register('student', guest())).toThrow('Preset "student" is already registered');
    expect(() => presets.extend('mentor', 'student', {})).toThrow('Preset "mentor" is already registered');
    expect(presets.create('mentor').name).toBe('Test Mentor');
  });
});
