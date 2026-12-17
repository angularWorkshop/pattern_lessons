import type { WidgetBuilder, WidgetKind } from './widget.js';

// TODO: a builder for dashboard widgets. Every step returns a new builder;
// the builder it was called on stays as it was, so one base can give several widgets.
export function widget(kind: WidgetKind): WidgetBuilder {
  throw new Error('Not implemented: widget');
}
