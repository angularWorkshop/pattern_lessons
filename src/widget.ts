export type WidgetKind = 'progress' | 'chart';

export interface WidgetLayout {
  col: number;
  row: number;
  cols: number;
}

export interface WidgetSettings {
  filters: Record<string, string>;
  hiddenSeries: string[];
  colors: { line: string; background: string };
}

export interface Widget {
  id: string;
  kind: WidgetKind;
  title: string;
  layout: WidgetLayout;
  settings: WidgetSettings;
  updatedAt: Date;
}

export type WidgetDefaults = Omit<Widget, 'id' | 'updatedAt'>;

export const WIDGET_DEFAULTS: Record<WidgetKind, WidgetDefaults> = {
  progress: {
    kind: 'progress',
    title: 'Course progress',
    layout: { col: 1, row: 1, cols: 2 },
    settings: { filters: {}, hiddenSeries: [], colors: { line: '#4c8dff', background: '#0c1523' } },
  },
  chart: {
    kind: 'chart',
    title: 'Minutes per week',
    layout: { col: 1, row: 1, cols: 4 },
    settings: { filters: { period: 'week' }, hiddenSeries: [], colors: { line: '#685cff', background: '#0c1523' } },
  },
};
