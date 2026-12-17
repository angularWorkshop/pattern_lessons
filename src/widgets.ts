import { WIDGET_DEFAULTS } from './widget.js';
import type { Widget, WidgetKind } from './widget.js';

// TODO: users report that widgets change each other's settings.
// Every widget these functions return must be independent from the defaults and from other widgets.

export function createWidget(id: string, kind: WidgetKind, now: Date): Widget {
  return { ...WIDGET_DEFAULTS[kind], id, updatedAt: now };
}

export function duplicateWidget(widget: Widget, id: string, now: Date): Widget {
  return {
    ...widget,
    id,
    title: `${widget.title} (copy)`,
    layout: { ...widget.layout, row: widget.layout.row + 1 },
    updatedAt: now,
  };
}

export function resetSettings(widget: Widget, now: Date): Widget {
  return { ...widget, settings: WIDGET_DEFAULTS[widget.kind].settings, updatedAt: now };
}
