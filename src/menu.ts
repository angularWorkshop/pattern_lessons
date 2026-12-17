export interface MenuItem {
  readonly label: string;
  linkCount(): number;
  pathTo(href: string): string[];
  render(activeHref: string, depth: number): string[];
}

export function indent(depth: number): string {
  return '  '.repeat(depth);
}
