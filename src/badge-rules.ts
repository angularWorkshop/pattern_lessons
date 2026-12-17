import type { BadgeTone, Course, StudentContext } from './course';

export interface BadgeRule {
  id: string;
  tone: BadgeTone;
  label(course: Course): string;
  applies(course: Course, ctx: StudentContext): boolean;
}

// TODO: move every badge condition of the old template here, one rule per badge,
// in the order the old template shows them.
export const badgeRules: BadgeRule[] = [];
