import { indent, type MenuItem } from './menu';

export function createLink(label: string, href: string): MenuItem {
  return {
    label,
    linkCount() {
      return 1;
    },
    pathTo(target) {
      return target === href ? [label] : [];
    },
    render(activeHref, depth) {
      const marker = activeHref === href ? '> ' : '';
      return [`${indent(depth)}${marker}${label}`];
    },
  };
}
