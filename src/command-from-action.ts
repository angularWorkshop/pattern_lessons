import type { Board } from './board.js';
import type { BoardAction, BoardCommand } from './board-action.js';

// TODO: turn a saved action back into a board command. The ready functions in commands.ts already know
// how to do and undo each action; the command you return must also carry the action it was made from.
// An action of a type the board does not know is an error.
export function commandFromAction(board: Board, action: BoardAction): BoardCommand {
  throw new Error('Not implemented: commandFromAction');
}
