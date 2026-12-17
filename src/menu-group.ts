import { indent, type MenuItem } from './menu';

export function createGroup(label: string, children: MenuItem[]): MenuItem {
  const items = [...children];

  const group: MenuItem = {
    label,
    linkCount() {
      return items.reduce((sum, item) => sum + item.linkCount(), 0);
    },
    pathTo(href) {
      for (const item of items) {
        const path = item.pathTo(href);
        if (path.length > 0) return [label, ...path];
      }
      return [];
    },
    render(activeHref, depth) {
      if (group.pathTo(activeHref).length === 0) {
        return [`${indent(depth)}${label} (${group.linkCount()})`];
      }
      return [`${indent(depth)}${label}`, ...items.flatMap((item) => item.render(activeHref, depth + 1))];
    },
  };

  return group;
}
