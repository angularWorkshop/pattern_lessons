export type ThemeName = 'light' | 'dark' | 'high-contrast';

export type NoticeKind = 'info' | 'error';

export interface UiNode {
  tag: 'button' | 'input' | 'p';
  className: string;
  text: string;
  theme: ThemeName;
}

export interface Button {
  readonly theme: ThemeName;
  render(label: string): UiNode;
}

export interface TextField {
  readonly theme: ThemeName;
  render(label: string): UiNode;
}

export interface Notice {
  readonly theme: ThemeName;
  render(kind: NoticeKind, message: string): UiNode;
}

export interface ThemeComponents {
  readonly theme: ThemeName;
  createButton(): Button;
  createTextField(): TextField;
  createNotice(): Notice;
}
