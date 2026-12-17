export interface Widget {
  mount(): Promise<void>;
  destroy(): void;
}

// The sidebar shows one widget per tab: opening a tab replaces the widget of the previous one.
// TODO: after a few tab switches the sidebar reacts to one event several times. Check this file too.
export class WidgetHost {
  private current: { tab: string; widget: Widget } | null = null;

  constructor(private readonly createWidget: (tab: string) => Widget) {}

  open(tab: string): void {
    const widget = this.createWidget(tab);
    this.current = { tab, widget };
    void widget.mount();
  }

  close(): void {
    this.current?.widget.destroy();
    this.current = null;
  }

  activeTab(): string | null {
    return this.current?.tab ?? null;
  }
}
