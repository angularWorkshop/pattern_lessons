import { button, text, type ModalView } from './modal-types';

// The old modal: every new kind of dialog added one more flag here.
// The lesson modals no longer use it. Kept to compare with, do not change.
export interface LegacyModalOptions {
  title: string;
  message: string;
  secondMessage?: string;
  primaryLabel: string;
  primaryDanger?: boolean;
  secondaryLabel?: string;
  hideSecondary?: boolean;
  busy?: boolean;
  busyLabel?: string;
  closable?: boolean;
  onPrimary(): void;
  onSecondary?(): void;
  onClose(): void;
}

export function renderLegacyModal(o: LegacyModalOptions): ModalView {
  const body = [text(o.message)];
  if (o.secondMessage) body.push(text(o.secondMessage));
  const footer = [];
  if (!o.hideSecondary) footer.push(button(o.secondaryLabel ?? 'Cancel', 'secondary', o.onSecondary ?? o.onClose, o.busy));
  const label = o.busy && o.busyLabel ? o.busyLabel : o.primaryLabel;
  footer.push(button(label, o.primaryDanger ? 'danger' : 'primary', o.onPrimary, o.busy));
  return { title: o.title, body, footer, closable: (o.closable ?? true) && !o.busy };
}
