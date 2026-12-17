import { Board, type Card } from './board.js';
import type { BoardAction, BoardCommand, SavedHistory } from './board-action.js';
import { commandFromAction } from './command-from-action.js';
import { CommandHistory } from './history.js';
import { HISTORY_KEY, type KeyValueStorage } from './storage.js';

export class BoardSession {
  private readonly history = new CommandHistory<BoardCommand>();

  constructor(
    readonly board: Board,
    private readonly storage: KeyValueStorage,
  ) {}

  run(action: BoardAction): void {
    this.history.run(commandFromAction(this.board, action));
  }

  undo(): boolean {
    return this.history.undo();
  }

  redo(): boolean {
    return this.history.redo();
  }

  save(): void {
    const saved: SavedHistory = {
      done: this.history.doneCommands().map((command) => command.action),
      undone: this.history.undoneCommands().map((command) => command.action),
    };
    this.storage.setItem(HISTORY_KEY, JSON.stringify(saved));
  }
}

function readSavedHistory(storage: KeyValueStorage): SavedHistory {
  const json = storage.getItem(HISTORY_KEY);
  if (json === null) return { done: [], undone: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Saved history is corrupted');
  }
  if (typeof parsed !== 'object' || parsed === null) throw new Error('Saved history is corrupted');
  const { done, undone } = parsed as Partial<Record<keyof SavedHistory, unknown>>;
  if (!Array.isArray(done) || !Array.isArray(undone)) throw new Error('Saved history is corrupted');
  return { done, undone };
}

export function restoreSession(initialCards: Card[], storage: KeyValueStorage): BoardSession {
  const saved = readSavedHistory(storage);
  const session = new BoardSession(new Board(initialCards), storage);
  for (const action of [...saved.done, ...saved.undone]) session.run(action);
  for (let i = 0; i < saved.undone.length; i++) session.undo();
  return session;
}
