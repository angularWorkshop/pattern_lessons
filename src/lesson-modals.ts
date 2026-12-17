import type { Modal } from './modal-types';

export interface DeleteLessonHandlers {
  onDelete(): Promise<void>;
  onClose(): void;
}

// TODO: build the lesson dialogs from createModal and slots instead of the flags of the old modal.
export function confirmDeleteLesson(lessonTitle: string, handlers: DeleteLessonHandlers): Modal {
  void lessonTitle;
  void handlers;
  throw new Error('Not implemented: confirmDeleteLesson');
}

export interface QuizResultHandlers {
  onRetry(): void;
  onClose(): void;
}

export function quizResult(score: number, total: number, handlers: QuizResultHandlers): Modal {
  void score;
  void total;
  void handlers;
  throw new Error('Not implemented: quizResult');
}
