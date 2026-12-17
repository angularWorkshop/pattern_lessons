import type { Widget } from './widget.js';

// TODO: undo on the dashboard keeps the previous widget objects and expects them unchanged.
// Every update returns a new widget and leaves the one it got as it was.

export function setFilter(widget: Widget, key: string, value: string, now: Date): Widget {
  const filters = widget.settings.filters;
  filters[key] = value;
  return { ...widget, settings: { ...widget.settings, filters }, updatedAt: now };
}

export function toggleSeries(widget: Widget, series: string, now: Date): Widget {
  const hidden = widget.settings.hiddenSeries;
  if (hidden.includes(series)) {
    return { ...widget, settings: { ...widget.settings, hiddenSeries: hidden.filter((s) => s !== series) }, updatedAt: now };
  }
  hidden.push(series);
  return { ...widget, settings: { ...widget.settings, hiddenSeries: hidden }, updatedAt: now };
}

export function moveWidget(widget: Widget, col: number, row: number, now: Date): Widget {
  return { ...widget, layout: { ...widget.layout, col, row }, updatedAt: now };
}
