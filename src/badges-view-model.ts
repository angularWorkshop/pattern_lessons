import { badgeRules, type BadgeRule } from './badge-rules';
import type { Badge, Course, StudentContext } from './course';

export const MAX_BADGES = 3;

export type BadgeFactory = (course: Course, ctx: StudentContext) => Badge[];

// TODO: build the badges of a card from the rules, so that a new badge is one more rule.
export function createBadgeFactory(rules: readonly BadgeRule[]): BadgeFactory {
  void rules;
  throw new Error('Not implemented: createBadgeFactory');
}

export const toBadges: BadgeFactory = (course, ctx) => createBadgeFactory(badgeRules)(course, ctx);
