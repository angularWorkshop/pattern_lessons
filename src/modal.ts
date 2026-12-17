import { button, type Modal, type ModalContext, type ModalNode, type ModalOptions, type Slot } from './modal-types';

export function createModal(options: ModalOptions): Modal {
  let busy = false;
  let closed = false;

  function close() {
    if (closed) return;
    closed = true;
    options.onClose();
  }

  function setBusy(value: boolean) {
    busy = value;
  }

  function fill(slot: Slot, ctx: ModalContext): ModalNode[] {
    return typeof slot === 'function' ? slot(ctx) : slot;
  }

  return {
    view() {
      const ctx: ModalContext = { busy, setBusy, close };
      return {
        title: options.title,
        body: fill(options.body, ctx),
        footer: options.footer ? fill(options.footer, ctx) : [button('Close', 'secondary', close, busy)],
        closable: (options.closable ?? true) && !busy,
      };
    },
    setBusy,
    close,
  };
}
