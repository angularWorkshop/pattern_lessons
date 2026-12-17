import { describe, expect, it } from 'vitest';
import { badgeRules, type BadgeRule } from '../../src/badge-rules';
import { renderBadges } from '../../src/badges-template';
import { createBadgeFactory, MAX_BADGES, toBadges } from '../../src/badges-view-model';
import { DAY_MS, type Course, type StudentContext } from '../../src/course';
import { legacyBadgesHtml } from '../../src/legacy-badges-template';

const NOW = 100 * DAY_MS;

function course(overrides: Partial<Course> = {}): Course {
  return {
    id: 'patterns',
    title: 'Design Patterns',
    publishedAt: NOW - 90 * DAY_MS,
    priceCents: 2900,
    discountPercent: 0,
    enrolledCount: 10,
    rating: null,
    ratingsCount: 0,
    ...overrides,
  };
}

function ctx(overrides: Partial<StudentContext> = {}): StudentContext {
  return { now: NOW, enrolledCourseIds: [], isSubscriber: false, ...overrides };
}

const ids = (c: Course, context: StudentContext = ctx()) => toBadges(c, context).map((b) => b.id);

const popular = { enrolledCount: 1000, rating: 4.5, ratingsCount: 50 };

describe('toBadges', () => {
  it('returns no badges for an ordinary paid course', () => {
    expect(toBadges(course(), ctx())).toEqual([]);
  });

  it('marks a course as New for less than 30 days after publishing', () => {
    expect(toBadges(course({ publishedAt: NOW - 29 * DAY_MS }), ctx())).toEqual([
      { id: 'new', label: 'New', tone: 'accent' },
    ]);
    expect(ids(course({ publishedAt: NOW - 30 * DAY_MS }))).toEqual([]);
  });

  it('takes the time from the context, not from the system clock', () => {
    const fresh = course({ publishedAt: 0 });

    expect(ids(fresh, ctx({ now: 5 * DAY_MS }))).toEqual(['new']);
    expect(ids(fresh, ctx({ now: 50 * DAY_MS }))).toEqual([]);
  });

  it('gives Bestseller only when enrollments, rating and number of ratings are all high enough', () => {
    expect(toBadges(course(popular), ctx())).toEqual([{ id: 'bestseller', label: 'Bestseller', tone: 'warning' }]);
    expect(ids(course({ ...popular, enrolledCount: 999 }))).toEqual([]);
    expect(ids(course({ ...popular, rating: 4.4 }))).toEqual([]);
    expect(ids(course({ ...popular, rating: null }))).toEqual([]);
    expect(ids(course({ ...popular, ratingsCount: 49 }))).toEqual([]);
  });

  it('shows the discount on a paid course the student has not enrolled in', () => {
    expect(toBadges(course({ discountPercent: 20 }), ctx())).toEqual([{ id: 'sale', label: '-20%', tone: 'accent' }]);
    expect(ids(course({ discountPercent: 20, priceCents: null }))).toEqual(['free']);
  });

  it('shows Included in subscription to a subscriber on a paid course', () => {
    expect(toBadges(course(), ctx({ isSubscriber: true }))).toEqual([
      { id: 'included', label: 'Included in subscription', tone: 'success' },
    ]);
    expect(ids(course({ priceCents: null }), ctx({ isSubscriber: true }))).toEqual(['free']);
  });

  it('shows Enrolled instead of the price badges once the student is enrolled', () => {
    const enrolled = ctx({ enrolledCourseIds: ['patterns'], isSubscriber: true });

    expect(toBadges(course({ discountPercent: 30 }), enrolled)).toEqual([
      { id: 'enrolled', label: 'Enrolled', tone: 'success' },
    ]);
    expect(ids(course({ priceCents: null }), enrolled)).toEqual(['enrolled']);
  });

  it('keeps the rule order and shows at most three badges', () => {
    const everything = course({ ...popular, publishedAt: NOW - DAY_MS, discountPercent: 10 });

    expect(MAX_BADGES).toBe(3);
    expect(ids(everything, ctx({ isSubscriber: true }))).toEqual(['new', 'bestseller', 'sale']);
    expect(badgeRules.map((rule) => rule.id)).toEqual(['enrolled', 'new', 'bestseller', 'sale', 'included', 'free']);
  });
});

describe('createBadgeFactory', () => {
  it('picks up a new rule without changes in the factory', () => {
    const certificate: BadgeRule = {
      id: 'certificate',
      tone: 'accent',
      label: () => 'Certificate',
      applies: (c) => c.title.startsWith('Design'),
    };
    const withCertificate = createBadgeFactory([certificate, ...badgeRules]);

    expect(withCertificate(course({ priceCents: null }), ctx())).toEqual([
      { id: 'certificate', label: 'Certificate', tone: 'accent' },
      { id: 'free', label: 'Free', tone: 'success' },
    ]);
  });

  it('returns no badges with no rules and keeps two factories apart', () => {
    const empty = createBadgeFactory([]);
    const onlyFree = createBadgeFactory(badgeRules.filter((rule) => rule.id === 'free'));
    const free = course({ priceCents: null, publishedAt: NOW });

    expect(empty(free, ctx())).toEqual([]);
    expect(onlyFree(free, ctx()).map((b) => b.id)).toEqual(['free']);
    expect(ids(free)).toEqual(['new', 'free']);
  });
});

describe('renderBadges', () => {
  it('only places the ready badges into the markup', () => {
    expect(renderBadges([])).toBe('');
    expect(
      renderBadges([
        { id: 'new', label: 'New', tone: 'accent' },
        { id: 'x', label: 'Anything', tone: 'warning' },
      ]),
    ).toBe('<span class="badge badge-accent">New</span><span class="badge badge-warning">Anything</span>');
  });

  it('produces the same HTML as the old template', () => {
    const cases: Array<[Course, StudentContext]> = [
      [course(), ctx()],
      [course({ publishedAt: NOW - DAY_MS, priceCents: null }), ctx()],
      [course({ ...popular, discountPercent: 15 }), ctx({ isSubscriber: true })],
      [course({ ...popular, publishedAt: NOW, discountPercent: 15 }), ctx({ isSubscriber: true })],
      [course({ discountPercent: 40 }), ctx({ enrolledCourseIds: ['patterns'] })],
      [course({ priceCents: null }), ctx({ enrolledCourseIds: ['other'], isSubscriber: true })],
    ];

    for (const [c, context] of cases) {
      expect(renderBadges(toBadges(c, context))).toBe(legacyBadgesHtml(c, context));
    }
  });
});
