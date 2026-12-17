export type ButtonVariant = 'primary' | 'secondary' | 'danger';

// What a modal shows, as data. A screen of any framework could draw it.
export type ModalNode =
  | { kind: 'text'; text: string }
  | { kind: 'button'; label: string; variant: ButtonVariant; disabled: boolean; onClick: () => void };

export interface ModalView {
  title: string;
  body: ModalNode[];
  footer: ModalNode[];
  // Whether the cross in the corner and Escape may close the modal.
  closable: boolean;
}

// What the modal gives to a slot that is a function (a render prop).
export interface ModalContext {
  busy: boolean;
  setBusy(busy: boolean): void;
  close(): void;
}

// A slot is either ready nodes or a function that builds them from the context.
export type Slot = ModalNode[] | ((ctx: ModalContext) => ModalNode[]);

export interface ModalOptions {
  title: string;
  body: Slot;
  footer?: Slot;
  closable?: boolean;
  onClose(): void;
}

export interface Modal {
  view(): ModalView;
  setBusy(busy: boolean): void;
  close(): void;
}

export const text = (value: string): ModalNode => ({ kind: 'text', text: value });

export const button = (
  label: string,
  variant: ButtonVariant,
  onClick: () => void,
  disabled = false,
): ModalNode => ({ kind: 'button', label, variant, disabled, onClick });
