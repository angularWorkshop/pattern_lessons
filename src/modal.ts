import type { Modal, ModalOptions } from './modal-types';

// TODO: a modal that knows only its frame (title, busy, closing) and takes
// its content from slots: ready nodes or functions that build them from the context.
export function createModal(options: ModalOptions): Modal {
  void options;
  throw new Error('Not implemented: createModal');
}
