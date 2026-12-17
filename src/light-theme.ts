import type { ThemeComponents } from './ui.js';

export const lightTheme: ThemeComponents = {
  theme: 'light',
  createButton() {
    return {
      theme: 'light',
      render: (label) => ({ tag: 'button', className: 'button button--light', text: label, theme: 'light' }),
    };
  },
  createTextField() {
    return {
      theme: 'light',
      render: (label) => ({ tag: 'input', className: 'field field--light', text: label, theme: 'light' }),
    };
  },
  createNotice() {
    return {
      theme: 'light',
      render: (kind, message) => ({
        tag: 'p',
        className: `notice notice--${kind} notice--light`,
        text: message,
        theme: 'light',
      }),
    };
  },
};
