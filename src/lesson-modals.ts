import { createModal } from './modal';
import { button, text, type Modal, type ModalNode } from './modal-types';

export interface DeleteLessonHandlers {
  onDelete(): Promise<void>;
  onClose(): void;
}

export function confirmDeleteLesson(lessonTitle: string, handlers: DeleteLessonHandlers): Modal {
  return createModal({
    title: 'Delete lesson',
    body: [text(`"${lessonTitle}" will be deleted for all students.`)],
    footer: ({ busy, setBusy, close }) => [
      button('Cancel', 'secondary', close, busy),
      button(busy ? 'Deleting…' : 'Delete', 'danger', async () => {
        setBusy(true);
        try {
          await handlers.onDelete();
        } catch {
          setBusy(false);
          return;
        }
        close();
      }, busy),
    ],
    onClose: handlers.onClose,
  });
}

export interface QuizResultHandlers {
  onRetry(): void;
  onClose(): void;
}

export function quizResult(score: number, total: number, handlers: QuizResultHandlers): Modal {
  const perfect = score === total;
  const body: ModalNode[] = [text(`${score} of ${total} correct`)];
  if (perfect) body.push(text('Perfect!'));

  return createModal({
    title: 'Quiz finished',
    body,
    footer: ({ close }) => [
      ...(perfect ? [] : [button('Retry', 'secondary', handlers.onRetry)]),
      button('Continue', 'primary', close),
    ],
    onClose: handlers.onClose,
  });
}
