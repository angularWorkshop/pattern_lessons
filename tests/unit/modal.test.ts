import { describe, expect, it, vi } from 'vitest';
import { createModal } from '../../src/modal';
import { button, text, type ModalContext, type ModalNode } from '../../src/modal-types';

type Button = Extract<ModalNode, { kind: 'button' }>;

function buttons(nodes: ModalNode[]): Button[] {
  return nodes.filter((node): node is Button => node.kind === 'button');
}

describe('createModal', () => {
  it('shows ready body nodes and a default Close button that closes the modal', () => {
    const onClose = vi.fn();
    const modal = createModal({ title: 'Saved', body: [text('Your draft is saved.')], onClose });

    const view = modal.view();
    expect(view.title).toBe('Saved');
    expect(view.body).toEqual([text('Your draft is saved.')]);
    expect(view.closable).toBe(true);
    expect(buttons(view.footer).map((b) => [b.label, b.variant, b.disabled])).toEqual([['Close', 'secondary', false]]);

    buttons(view.footer)[0]?.onClick();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls a body render prop with the context on every view', () => {
    const body = vi.fn((ctx: ModalContext) => [text(ctx.busy ? 'Uploading…' : 'Pick a file')]);
    const modal = createModal({ title: 'Upload', body, onClose: () => undefined });

    expect(modal.view().body).toEqual([text('Pick a file')]);
    modal.setBusy(true);
    expect(modal.view().body).toEqual([text('Uploading…')]);
    expect(body).toHaveBeenCalledTimes(2);
  });

  it('puts its own footer instead of the default one, as nodes or as a render prop', () => {
    const save = vi.fn();
    const fixed = createModal({
      title: 'Settings',
      body: [],
      footer: [button('Save', 'primary', save)],
      onClose: () => undefined,
    });
    expect(buttons(fixed.view().footer).map((b) => b.label)).toEqual(['Save']);

    const rendered = createModal({
      title: 'Settings',
      body: [],
      footer: ({ busy }) => [button(busy ? 'Saving…' : 'Save', 'primary', save, busy)],
      onClose: () => undefined,
    });
    rendered.setBusy(true);
    expect(buttons(rendered.view().footer).map((b) => [b.label, b.disabled])).toEqual([['Saving…', true]]);
  });

  it('gives slots a context that closes the modal and changes busy', () => {
    const onClose = vi.fn();
    let ctx: ModalContext | undefined;
    const modal = createModal({
      title: 'Context',
      body: (c) => {
        ctx = c;
        return [];
      },
      onClose,
    });

    modal.view();
    ctx?.setBusy(true);
    expect(modal.view().closable).toBe(false);
    ctx?.close();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose only once however many times it is closed', () => {
    const onClose = vi.fn();
    const modal = createModal({ title: 'Once', body: [], onClose });

    modal.close();
    modal.close();
    buttons(modal.view().footer)[0]?.onClick();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('cannot be closed from the corner while busy or when closable is false', () => {
    const modal = createModal({ title: 'Busy', body: [], onClose: () => undefined });
    modal.setBusy(true);
    const view = modal.view();

    expect(view.closable).toBe(false);
    expect(buttons(view.footer)[0]?.disabled).toBe(true);
    modal.setBusy(false);
    expect(modal.view().closable).toBe(true);
    expect(createModal({ title: 'Must answer', body: [], closable: false, onClose: () => undefined }).view().closable).toBe(false);
  });
});
