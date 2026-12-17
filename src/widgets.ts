import { WIDGET_DEFAULTS } from './widget.js';
import type { Widget, WidgetKind } from './widget.js';

export function createWidget(id: string, kind: WidgetKind, now: Date): Widget {
  return { ...structuredClone(WIDGET_DEFAULTS[kind]), id, updatedAt: now };
}

export function duplicateWidget(widget: Widget, id: string, now: Date): Widget {
  const copy = structuredClone(widget);
  return {
    ...copy,
    id,
    title: `${widget.title} (copy)`,
    layout: { ...copy.layout, row: copy.layout.row + 1 },
    updatedAt: now,
  };
}

export function resetSettings(widget: Widget, now: Date): Widget {
  return { ...widget, settings: structuredClone(WIDGET_DEFAULTS[widget.kind].settings), updatedAt: now };
}
