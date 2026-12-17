import { lightTheme } from './light-theme.js';
import type { NoticeKind, ThemeComponents, ThemeName } from './ui.js';

const kindLabels: Record<NoticeKind, string> = { info: 'Info', error: 'Error' };

export const darkTheme: ThemeComponents = {
  theme: 'dark',
  createButton() {
    return {
      theme: 'dark',
      render: (label) => ({ tag: 'button', className: 'button button--dark', text: label, theme: 'dark' }),
    };
  },
  createTextField() {
    return {
      theme: 'dark',
      render: (label) => ({ tag: 'input', className: 'field field--dark', text: label, theme: 'dark' }),
    };
  },
  createNotice() {
    return {
      theme: 'dark',
      render: (kind, message) => ({
        tag: 'p',
        className: `notice notice--${kind} notice--dark`,
        text: message,
        theme: 'dark',
      }),
    };
  },
};

export const highContrastTheme: ThemeComponents = {
  theme: 'high-contrast',
  createButton() {
    return {
      theme: 'high-contrast',
      render: (label) => ({
        tag: 'button',
        className: 'button button--high-contrast',
        text: label,
        theme: 'high-contrast',
      }),
    };
  },
  createTextField() {
    return {
      theme: 'high-contrast',
      render: (label) => ({
        tag: 'input',
        className: 'field field--high-contrast',
        text: label,
        theme: 'high-contrast',
      }),
    };
  },
  createNotice() {
    return {
      theme: 'high-contrast',
      render: (kind, message) => ({
        tag: 'p',
        className: `notice notice--${kind} notice--high-contrast`,
        text: `${kindLabels[kind]}: ${message}`,
        theme: 'high-contrast',
      }),
    };
  },
};

const themes: Record<ThemeName, ThemeComponents> = {
  light: lightTheme,
  dark: darkTheme,
  'high-contrast': highContrastTheme,
};

function isThemeName(name: string): name is ThemeName {
  return Object.hasOwn(themes, name);
}

export function getThemeComponents(name: string): ThemeComponents {
  if (!isThemeName(name)) {
    throw new Error(`Unknown theme "${name}"`);
  }
  return themes[name];
}
