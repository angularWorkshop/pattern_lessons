import type { UserPresets } from './test-user.js';
import { createUserPresets } from './user-presets.js';

/** Presets the platform tests use: three base users and a premium student. */
export function defaultPresets(): UserPresets {
  const presets = createUserPresets();

  presets.register('student', {
    name: 'Test Student',
    roles: ['student'],
    createdAt: new Date('2026-09-01T09:00:00Z'),
    subscription: null,
    settings: { locale: 'en', notifications: { email: true, push: false } },
    progress: [{ courseId: 'patterns', completedLessons: ['T01-E01'] }],
  });

  presets.register('mentor', {
    name: 'Test Mentor',
    roles: ['student', 'mentor'],
    createdAt: new Date('2026-03-15T09:00:00Z'),
    subscription: null,
    settings: { locale: 'ru', notifications: { email: true, push: true } },
    progress: [],
  });

  presets.register('admin', {
    name: 'Test Admin',
    roles: ['admin'],
    createdAt: new Date('2025-12-01T09:00:00Z'),
    subscription: null,
    settings: { locale: 'en', notifications: { email: false, push: false } },
    progress: [],
  });

  presets.extend('premium-student', 'student', {
    name: 'Premium Student',
    subscription: { plan: 'yearly', renewsAt: new Date('2027-09-01T09:00:00Z') },
  });

  return presets;
}
