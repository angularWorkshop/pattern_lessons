import type { Widget } from './widget.js';

export function setFilter(widget: Widget, key: string, value: string, now: Date): Widget {
  const filters = { ...widget.settings.filters, [key]: value };
  return { ...widget, settings: { ...widget.settings, filters }, updatedAt: now };
}

export function toggleSeries(widget: Widget, series: string, now: Date): Widget {
  const hidden = widget.settings.hiddenSeries;
  const hiddenSeries = hidden.includes(series) ? hidden.filter((s) => s !== series) : [...hidden, series];
  return { ...widget, settings: { ...widget.settings, hiddenSeries }, updatedAt: now };
}

export function moveWidget(widget: Widget, col: number, row: number, now: Date): Widget {
  return { ...widget, layout: { ...widget.layout, col, row }, updatedAt: now };
}
