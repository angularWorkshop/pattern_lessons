import type { HttpGet } from './widget-types';

export type WidgetEvent =
  | { type: 'load-start'; courseId: string }
  | { type: 'load-success'; courseId: string; ms: number }
  | { type: 'load-error'; courseId: string; message: string };

export interface WidgetSdkOptions {
  api: string;
  baseUrl: string;
  layout?: string;
  onEvent?: (event: WidgetEvent) => void;
}

export interface WidgetSdkDeps {
  http: HttpGet;
  now: () => number;
}

export interface WidgetSdk {
  render(courseId: string): Promise<string[]>;
  setLayout(layout: string): void;
}

export const UNAVAILABLE = 'Course is unavailable';
