import type { Board, Card } from './board.js';
import type { BoardAction } from './board-action.js';
import type { KeyValueStorage } from './storage.js';

// TODO: a session runs board actions as commands, with undo and redo, and saves its history to the storage.
// After a restart a new session is built from the initial cards and the saved history,
// and it must behave as if the app had never been closed.
export class BoardSession {
  constructor(
    readonly board: Board,
    private readonly storage: KeyValueStorage,
  ) {}

  run(action: BoardAction): void {
    throw new Error('Not implemented: BoardSession.run');
  }

  undo(): boolean {
    throw new Error('Not implemented: BoardSession.undo');
  }

  redo(): boolean {
    throw new Error('Not implemented: BoardSession.redo');
  }

  save(): void {
    throw new Error('Not implemented: BoardSession.save');
  }
}

export function restoreSession(initialCards: Card[], storage: KeyValueStorage): BoardSession {
  throw new Error('Not implemented: restoreSession');
}
