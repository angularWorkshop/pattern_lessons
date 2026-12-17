import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fixtures } from '../../src/testing/fixtures';
import { legacyFixtures } from './legacy-fixtures';

const source = readFileSync(new URL('../../src/testing/fixtures.ts', import.meta.url), 'utf8');

describe('fixtures rewritten with the builder', () => {
  it('keeps every scenario that the tests use', () => {
    expect(Object.keys(fixtures).sort()).toEqual(Object.keys(legacyFixtures).sort());
  });

  it.each(Object.keys(legacyFixtures))('%s builds exactly the same data as before', (name) => {
    const key = name as keyof typeof legacyFixtures;
    expect(fixtures[key]()).toEqual(legacyFixtures[key]());
  });

  it('returns a new object on every call', () => {
    const one = fixtures.halfway();
    one.plan = 'free';
    expect(fixtures.halfway()).not.toBe(one);
    expect(fixtures.halfway().plan).toBe('pro');
  });

  it('is written with anEnrollment() instead of object literals', () => {
    expect(source).toMatch(/from '\.\/enrollment-builder'/);
    expect(source).not.toMatch(/completedAt\s*:/);
    expect(source).not.toMatch(/lessons\s*:/);
    expect(source).not.toMatch(/accessUntil\s*:/);
    expect(source.split('\n').length).toBeLessThan(40);
  });
});
