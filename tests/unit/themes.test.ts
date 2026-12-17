import { lightTheme } from '../../src/light-theme.js';
import { darkTheme, getThemeComponents, highContrastTheme } from '../../src/themes.js';
import type { ThemeComponents, UiNode } from '../../src/ui.js';

function renderParts(components: ThemeComponents): UiNode[] {
  return [
    components.createButton().render('Save'),
    components.createTextField().render('Course title'),
    components.createNotice().render('info', 'Draft saved'),
  ];
}

describe('theme sets', () => {
  it('the dark set makes a dark button, text field and notice', () => {
    expect(renderParts(darkTheme)).toEqual([
      { tag: 'button', className: 'button button--dark', text: 'Save', theme: 'dark' },
      { tag: 'input', className: 'field field--dark', text: 'Course title', theme: 'dark' },
      { tag: 'p', className: 'notice notice--info notice--dark', text: 'Draft saved', theme: 'dark' },
    ]);
  });

  it('the high-contrast set makes a high-contrast button, text field and notice', () => {
    expect(renderParts(highContrastTheme)).toEqual([
      { tag: 'button', className: 'button button--high-contrast', text: 'Save', theme: 'high-contrast' },
      { tag: 'input', className: 'field field--high-contrast', text: 'Course title', theme: 'high-contrast' },
      {
        tag: 'p',
        className: 'notice notice--info notice--high-contrast',
        text: 'Info: Draft saved',
        theme: 'high-contrast',
      },
    ]);
  });

  it('a high-contrast notice names its kind in the text, the other themes do not', () => {
    expect(highContrastTheme.createNotice().render('error', 'Wrong password').text).toBe('Error: Wrong password');
    expect(darkTheme.createNotice().render('error', 'Wrong password').text).toBe('Wrong password');
    expect(lightTheme.createNotice().render('error', 'Wrong password').text).toBe('Wrong password');
  });

  it('every part of a set and the set itself carry the same theme', () => {
    for (const components of [lightTheme, darkTheme, highContrastTheme]) {
      const parts = [components.createButton(), components.createTextField(), components.createNotice()];
      expect(parts.map((part) => part.theme)).toEqual([components.theme, components.theme, components.theme]);
      for (const node of renderParts(components)) {
        expect(node.theme).toBe(components.theme);
        expect(node.className).toContain(`--${components.theme}`);
      }
    }
  });
});

describe('getThemeComponents', () => {
  it('returns the set for each theme name', () => {
    expect(getThemeComponents('light')).toBe(lightTheme);
    expect(getThemeComponents('dark')).toBe(darkTheme);
    expect(getThemeComponents('high-contrast')).toBe(highContrastTheme);
  });

  it('an unknown theme name is an error', () => {
    expect(() => getThemeComponents('sepia')).toThrow('Unknown theme "sepia"');
    expect(() => getThemeComponents('toString')).toThrow('Unknown theme "toString"');
  });
});
