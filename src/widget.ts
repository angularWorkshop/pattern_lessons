export type WidgetKind = 'progress' | 'streak' | 'deadlines' | 'chart';

export interface WidgetConfig {
  kind: WidgetKind;
  title: string;
  size: { cols: number; rows: number };
  position: { col: number; row: number } | null;
  refreshSeconds: number | null;
  filters: Record<string, string>;
  hidden: boolean;
}

// Every step returns a builder, so calls can be chained.
export interface WidgetBuilder {
  title(text: string): WidgetBuilder;
  size(cols: number, rows?: number): WidgetBuilder;
  at(col: number, row: number): WidgetBuilder;
  refreshEvery(seconds: number): WidgetBuilder;
  filter(key: string, value: string): WidgetBuilder;
  hidden(): WidgetBuilder;
  build(): WidgetConfig;
}

export const GRID_COLUMNS = 4;
