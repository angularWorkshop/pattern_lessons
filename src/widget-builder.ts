import { GRID_COLUMNS, type WidgetBuilder, type WidgetConfig, type WidgetKind } from './widget.js';

const defaultTitles: Record<WidgetKind, string> = {
  progress: 'Progress',
  streak: 'Study streak',
  deadlines: 'Deadlines',
  chart: 'Chart',
};

const isWhole = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max;

function builderFrom(config: WidgetConfig): WidgetBuilder {
  const next = (changes: Partial<WidgetConfig>) => builderFrom({ ...config, ...changes });
  return {
    title(text) {
      const title = text.trim();
      if (!title) throw new Error('Widget title must not be empty');
      return next({ title });
    },
    size(cols, rows = 1) {
      if (!isWhole(cols, 1, GRID_COLUMNS) || !isWhole(rows, 1, 2)) throw new Error(`Invalid widget size: ${cols}x${rows}`);
      return next({ size: { cols, rows } });
    },
    at(col, row) {
      if (!isWhole(col, 1, GRID_COLUMNS) || !isWhole(row, 1, Number.MAX_SAFE_INTEGER)) {
        throw new Error(`Invalid widget position: ${col},${row}`);
      }
      return next({ position: { col, row } });
    },
    refreshEvery(seconds) {
      if (!(seconds >= 30)) throw new Error('Refresh interval must be at least 30 seconds');
      return next({ refreshSeconds: seconds });
    },
    filter(key, value) {
      return next({ filters: { ...config.filters, [key]: value } });
    },
    hidden() {
      return next({ hidden: true });
    },
    build() {
      const { position, size } = config;
      if (position && position.col + size.cols - 1 > GRID_COLUMNS) {
        throw new Error(`Widget does not fit: column ${position.col} + ${size.cols} columns`);
      }
      return {
        ...config,
        size: { ...size },
        position: position && { ...position },
        filters: { ...config.filters },
      };
    },
  };
}

export function widget(kind: WidgetKind): WidgetBuilder {
  return builderFrom({
    kind,
    title: defaultTitles[kind],
    size: { cols: 1, rows: 1 },
    position: null,
    refreshSeconds: null,
    filters: {},
    hidden: false,
  });
}
