import { describe, expect, it, vi } from 'vitest';
import { confirmDeleteLesson, quizResult } from '../../src/lesson-modals';
import { renderLegacyModal } from '../../src/legacy-modal';
import { text, type Modal, type ModalNode } from '../../src/modal-types';

type Button = Extract<ModalNode, { kind: 'button' }>;

function buttons(modal: Modal): Button[] {
  return modal.view().footer.filter((node): node is Button => node.kind === 'button');
}

function press(modal: Modal, label: string): unknown {
  const target = buttons(modal).find((b) => b.label === label);
  if (!target) throw new Error(`No button ${label}`);
  return target.onClick();
}

const shape = (modal: Modal) => buttons(modal).map((b) => [b.label, b.variant, b.disabled]);

function deferred() {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('confirmDeleteLesson', () => {
  it('asks for confirmation like the old modal did', () => {
    const modal = confirmDeleteLesson('Observer', { onDelete: async () => undefined, onClose: () => undefined });
    const legacy = renderLegacyModal({
      title: 'Delete lesson',
      message: '"Observer" will be deleted for all students.',
      primaryLabel: 'Delete',
      primaryDanger: true,
      onPrimary: () => undefined,
      onClose: () => undefined,
    });

    const view = modal.view();
    expect([view.title, view.body, view.closable]).toEqual([legacy.title, legacy.body, legacy.closable]);
    expect(shape(modal)).toEqual([
      ['Cancel', 'secondary', false],
      ['Delete', 'danger', false],
    ]);
  });

  it('shows Deleting… and blocks the modal while the lesson is being deleted, then closes it', async () => {
    const request = deferred();
    const onDelete = vi.fn(() => request.promise);
    const onClose = vi.fn();
    const modal = confirmDeleteLesson('Observer', { onDelete, onClose });

    const done = press(modal, 'Delete');
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(shape(modal)).toEqual([
      ['Cancel', 'secondary', true],
      ['Deleting…', 'danger', true],
    ]);
    expect(modal.view().closable).toBe(false);
    expect(onClose).not.toHaveBeenCalled();

    request.resolve();
    await done;
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('stays open and usable again when the deletion fails', async () => {
    const onClose = vi.fn();
    const modal = confirmDeleteLesson('Observer', {
      onDelete: () => Promise.reject(new Error('403')),
      onClose,
    });

    await press(modal, 'Delete');

    expect(onClose).not.toHaveBeenCalled();
    expect(shape(modal)).toEqual([
      ['Cancel', 'secondary', false],
      ['Delete', 'danger', false],
    ]);
    expect(modal.view().closable).toBe(true);
  });

  it('closes on Cancel without deleting', () => {
    const onDelete = vi.fn(async () => undefined);
    const onClose = vi.fn();
    const modal = confirmDeleteLesson('Observer', { onDelete, onClose });

    press(modal, 'Cancel');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });
});

describe('quizResult', () => {
  it('praises a perfect score and offers only Continue', () => {
    const onClose = vi.fn();
    const modal = quizResult(5, 5, { onRetry: () => undefined, onClose });

    expect(modal.view().title).toBe('Quiz finished');
    expect(modal.view().body).toEqual([text('5 of 5 correct'), text('Perfect!')]);
    expect(shape(modal)).toEqual([['Continue', 'primary', false]]);
    press(modal, 'Continue');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('offers Retry below a perfect score, and Retry does not close the modal', () => {
    const onRetry = vi.fn();
    const onClose = vi.fn();
    const modal = quizResult(3, 5, { onRetry, onClose });

    expect(modal.view().body).toEqual([text('3 of 5 correct')]);
    expect(shape(modal)).toEqual([
      ['Retry', 'secondary', false],
      ['Continue', 'primary', false],
    ]);
    press(modal, 'Retry');
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });
});
