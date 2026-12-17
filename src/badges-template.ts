import type { Badge } from './course';

export function renderBadges(badges: Badge[]): string {
  return badges.map((badge) => `<span class="badge badge-${badge.tone}">${badge.label}</span>`).join('');
}
