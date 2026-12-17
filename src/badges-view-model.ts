import { badgeRules, type BadgeRule } from './badge-rules';
import type { Badge, Course, StudentContext } from './course';

export const MAX_BADGES = 3;

export type BadgeFactory = (course: Course, ctx: StudentContext) => Badge[];

export function createBadgeFactory(rules: readonly BadgeRule[]): BadgeFactory {
  return (course, ctx) =>
    rules
      .filter((rule) => rule.applies(course, ctx))
      .slice(0, MAX_BADGES)
      .map((rule) => ({ id: rule.id, label: rule.label(course), tone: rule.tone }));
}

export const toBadges: BadgeFactory = createBadgeFactory(badgeRules);
