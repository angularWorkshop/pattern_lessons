import { describe, expect, it } from 'vitest';
import type { MenuItem } from '../../src/menu';
import { createGroup } from '../../src/menu-group';
import { createLink } from '../../src/menu-link';

function coursesMenu(): MenuItem {
  return createGroup('Courses', [
    createGroup('Patterns', [createLink('Strategy', '/patterns/strategy'), createLink('Proxy', '/patterns/proxy')]),
    createGroup('TypeScript', [createLink('Generics', '/ts/generics')]),
    createLink('Catalog', '/catalog'),
  ]);
}

describe('createLink', () => {
  it('finds itself by href and nothing else', () => {
    const link = createLink('Profile', '/profile');

    expect(link.label).toBe('Profile');
    expect(link.pathTo('/profile')).toEqual(['Profile']);
    expect(link.pathTo('/settings')).toEqual([]);
  });

  it('counts as one link and renders one indented line, marked when active', () => {
    const link = createLink('Profile', '/profile');

    expect(link.linkCount()).toBe(1);
    expect(link.render('/settings', 0)).toEqual(['Profile']);
    expect(link.render('/profile', 2)).toEqual(['    > Profile']);
  });
});

describe('createGroup', () => {
  it('builds the path of labels from the group down to a nested link', () => {
    expect(coursesMenu().pathTo('/patterns/proxy')).toEqual(['Courses', 'Patterns', 'Proxy']);
    expect(coursesMenu().pathTo('/catalog')).toEqual(['Courses', 'Catalog']);
  });

  it('returns an empty path when the link is not inside', () => {
    expect(coursesMenu().pathTo('/billing')).toEqual([]);
    expect(createGroup('Empty', []).pathTo('/billing')).toEqual([]);
  });

  it('counts links on every level, not groups', () => {
    expect(coursesMenu().linkCount()).toBe(4);
    expect(createGroup('Empty', []).linkCount()).toBe(0);
    expect(createGroup('Outer', [createGroup('Inner', [])]).linkCount()).toBe(0);
  });

  it('opens only the groups on the way to the active link', () => {
    expect(coursesMenu().render('/patterns/proxy', 0)).toEqual([
      'Courses',
      '  Patterns',
      '    Strategy',
      '    > Proxy',
      '  TypeScript (1)',
      '  Catalog',
    ]);
  });

  it('stays closed with its link count when the active link is elsewhere', () => {
    expect(coursesMenu().render('/billing', 1)).toEqual(['  Courses (4)']);
    expect(createGroup('Empty', []).render('/billing', 0)).toEqual(['Empty (0)']);
  });

  it('takes the first matching link when the same href appears twice', () => {
    const menu = createGroup('Learn', [
      createGroup('Recent', [createLink('Proxy', '/patterns/proxy')]),
      createGroup('All courses', [createLink('Proxy', '/patterns/proxy')]),
    ]);

    expect(menu.pathTo('/patterns/proxy')).toEqual(['Learn', 'Recent', 'Proxy']);
  });

  it('works with any MenuItem inside, without knowing its kind', () => {
    const badge: MenuItem = {
      label: 'Certificates',
      linkCount: () => 3,
      pathTo: (href) => (href.startsWith('/certificates/') ? ['Certificates', href.slice(14)] : []),
      render: (_activeHref, depth) => [`${'  '.repeat(depth)}Certificates [3 new]`],
    };
    const menu = createGroup('Account', [createLink('Profile', '/profile'), badge]);

    expect(menu.linkCount()).toBe(4);
    expect(menu.pathTo('/certificates/patterns')).toEqual(['Account', 'Certificates', 'patterns']);
    expect(menu.render('/profile', 0)).toEqual(['Account', '  > Profile', '  Certificates [3 new]']);
  });

  it('keeps its own list of children', () => {
    const children = [createLink('Profile', '/profile')];
    const menu = createGroup('Account', children);

    children.push(createLink('Billing', '/billing'));

    expect(menu.linkCount()).toBe(1);
    expect(menu.pathTo('/billing')).toEqual([]);
  });
});
