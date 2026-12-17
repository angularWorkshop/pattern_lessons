import { describe, expect, it } from 'vitest';
import { createGroup } from '../../src/menu-group';
import { createLink } from '../../src/menu-link';
import { renderSidebar } from '../../src/sidebar';

function platformMenu() {
  return [
    createLink('Dashboard', '/'),
    createGroup('Courses', [
      createGroup('Patterns', [createLink('Strategy', '/patterns/strategy'), createLink('Proxy', '/patterns/proxy')]),
      createLink('Catalog', '/catalog'),
    ]),
    createGroup('Account', [createLink('Profile', '/profile'), createLink('Billing', '/billing')]),
  ];
}

describe('renderSidebar', () => {
  it('renders links and groups side by side and builds breadcrumbs', () => {
    const sidebar = renderSidebar(platformMenu(), '/patterns/strategy');

    expect(sidebar.lines).toEqual([
      'Dashboard',
      'Courses',
      '  Patterns',
      '    > Strategy',
      '    Proxy',
      '  Catalog',
      'Account (2)',
    ]);
    expect(sidebar.breadcrumbs).toBe('Courses / Patterns / Strategy');
  });

  it('has empty breadcrumbs and closed groups for an unknown page', () => {
    const sidebar = renderSidebar(platformMenu(), '/404');

    expect(sidebar.lines).toEqual(['Dashboard', 'Courses (3)', 'Account (2)']);
    expect(sidebar.breadcrumbs).toBe('');
  });
});
