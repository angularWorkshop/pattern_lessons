import type { ThemeComponents, UiNode } from './ui.js';

export function renderLoginForm(components: ThemeComponents, error?: string): UiNode[] {
  const field = components.createTextField();
  const button = components.createButton();
  const nodes: UiNode[] = [];
  if (error) {
    nodes.push(components.createNotice().render('error', error));
  }
  nodes.push(field.render('Email'), field.render('Password'), button.render('Sign in'));
  return nodes;
}
