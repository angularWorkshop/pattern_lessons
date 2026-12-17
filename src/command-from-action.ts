import type { Board } from './board.js';
import type { BoardAction, BoardCommand } from './board-action.js';
import { addCardCommand, moveCardCommand, removeCardCommand } from './commands.js';

export function commandFromAction(board: Board, action: BoardAction): BoardCommand {
  switch (action.type) {
    case 'add':
      return { ...addCardCommand(board, action.card), action };
    case 'move':
      return { ...moveCardCommand(board, action.cardId, action.to), action };
    case 'remove':
      return { ...removeCardCommand(board, action.cardId), action };
    default: {
      const unknown: { type?: unknown } = action;
      throw new Error(`Unknown command type: ${String(unknown.type)}`);
    }
  }
}
