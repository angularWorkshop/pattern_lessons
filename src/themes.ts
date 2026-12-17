import type { ThemeComponents } from './ui.js';

// TODO: the dark set. Same parts and class names as in light-theme.ts, but for the dark theme.
export const darkTheme: ThemeComponents = {
  theme: 'dark',
  createButton() {
    throw new Error('Not implemented: dark button');
  },
  createTextField() {
    throw new Error('Not implemented: dark text field');
  },
  createNotice() {
    throw new Error('Not implemented: dark notice');
  },
};

// TODO: the high-contrast set. A notice here must not rely on color alone: its text names the kind.
export const highContrastTheme: ThemeComponents = {
  theme: 'high-contrast',
  createButton() {
    throw new Error('Not implemented: high-contrast button');
  },
  createTextField() {
    throw new Error('Not implemented: high-contrast text field');
  },
  createNotice() {
    throw new Error('Not implemented: high-contrast notice');
  },
};

// TODO: return the set for a theme name that comes from user settings.
export function getThemeComponents(name: string): ThemeComponents {
  throw new Error(`Not implemented: getThemeComponents("${name}")`);
}
