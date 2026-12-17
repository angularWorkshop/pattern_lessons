import type { ThemeComponents, UiNode } from './ui.js';

// TODO: build the login form only from the parts of the given set.
export function renderLoginForm(components: ThemeComponents, error?: string): UiNode[] {
  throw new Error(`Not implemented: login form for the ${components.theme} theme${error ? ' with an error' : ''}`);
}
