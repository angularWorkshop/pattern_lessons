import type { MenuItem } from './menu';

export interface Sidebar {
  lines: string[];
  breadcrumbs: string;
}

export function renderSidebar(items: MenuItem[], activeHref: string): Sidebar {
  const lines = items.flatMap((item) => item.render(activeHref, 0));
  let path: string[] = [];
  for (const item of items) {
    path = item.pathTo(activeHref);
    if (path.length > 0) break;
  }
  return { lines, breadcrumbs: path.join(' / ') };
}
