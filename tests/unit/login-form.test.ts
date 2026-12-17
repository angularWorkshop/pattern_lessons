import { lightTheme } from '../../src/light-theme.js';
import { renderLoginForm } from '../../src/login-form.js';
import { darkTheme, highContrastTheme } from '../../src/themes.js';
import type { ThemeComponents, UiNode } from '../../src/ui.js';

function testNode(tag: UiNode['tag'], text: string): UiNode {
  return { tag, className: `test-${tag}`, text, theme: 'light' };
}

function testTheme() {
  const createButton = vi.fn(() => ({ theme: 'light' as const, render: (label: string) => testNode('button', label) }));
  const createTextField = vi.fn(() => ({ theme: 'light' as const, render: (label: string) => testNode('input', label) }));
  const createNotice = vi.fn(() => ({
    theme: 'light' as const,
    render: (kind: 'info' | 'error', message: string) => testNode('p', `${kind}/${message}`),
  }));
  const components: ThemeComponents = { theme: 'light', createButton, createTextField, createNotice };
  return { components, createButton, createTextField, createNotice };
}

describe('renderLoginForm', () => {
  it('builds the form from two text fields and a button of the given set', () => {
    expect(renderLoginForm(lightTheme)).toEqual([
      { tag: 'input', className: 'field field--light', text: 'Email', theme: 'light' },
      { tag: 'input', className: 'field field--light', text: 'Password', theme: 'light' },
      { tag: 'button', className: 'button button--light', text: 'Sign in', theme: 'light' },
    ]);
  });

  it('with an error the form starts with an error notice of the same set', () => {
    const nodes = renderLoginForm(highContrastTheme, 'Wrong password');
    expect(nodes).toHaveLength(4);
    expect(nodes[0]).toEqual({
      tag: 'p',
      className: 'notice notice--error notice--high-contrast',
      text: 'Error: Wrong password',
      theme: 'high-contrast',
    });
    expect(nodes.slice(1).map((node) => node.text)).toEqual(['Email', 'Password', 'Sign in']);
  });

  it('every part of a dark form is dark', () => {
    const nodes = renderLoginForm(darkTheme, 'Wrong password');
    expect(nodes.map((node) => node.theme)).toEqual(['dark', 'dark', 'dark', 'dark']);
  });

  it('takes a set written in the test and makes every part with it', () => {
    const { components, createButton, createTextField, createNotice } = testTheme();
    expect(renderLoginForm(components, 'Wrong password')).toEqual([
      testNode('p', 'error/Wrong password'),
      testNode('input', 'Email'),
      testNode('input', 'Password'),
      testNode('button', 'Sign in'),
    ]);
    expect(createButton).toHaveBeenCalled();
    expect(createTextField).toHaveBeenCalled();
    expect(createNotice).toHaveBeenCalledTimes(1);
  });

  it('without an error no notice is created', () => {
    const { components, createNotice } = testTheme();
    expect(renderLoginForm(components)).toHaveLength(3);
    expect(renderLoginForm(components, '')).toHaveLength(3);
    expect(createNotice).not.toHaveBeenCalled();
  });

  it('switching the set changes every part, the texts stay the same', () => {
    const light = renderLoginForm(lightTheme, 'Wrong password');
    const dark = renderLoginForm(darkTheme, 'Wrong password');
    expect(dark.map((node) => [node.tag, node.text])).toEqual(light.map((node) => [node.tag, node.text]));
    dark.forEach((node, index) => {
      expect(node.className).not.toBe(light[index]?.className);
    });
  });
});
