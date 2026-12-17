import { Board, type Card } from '../../src/board.js';
import type { BoardAction } from '../../src/board-action.js';
import { commandFromAction } from '../../src/command-from-action.js';

const cards = (): Card[] => [
  { id: 'c1', title: 'Read the theory', column: 'todo' },
  { id: 'c2', title: 'Write the commands', column: 'todo' },
  { id: 'c3', title: 'Run the tests', column: 'doing' },
];

const ids = (board: Board) => board.list().map((card) => card.id);

describe('commandFromAction', () => {
  it('turns each action into a command that keeps the action and does not change the board yet', () => {
    const board = new Board(cards());
    const add: BoardAction = { type: 'add', card: { id: 'c4', title: 'Ship it', column: 'todo' } };
    const move: BoardAction = { type: 'move', cardId: 'c1', to: 'done' };
    const remove: BoardAction = { type: 'remove', cardId: 'c2' };

    const commands = [add, move, remove].map((action) => commandFromAction(board, action));

    expect(commands.map((command) => command.action)).toEqual([add, move, remove]);
    expect(board.list()).toEqual(cards());

    for (const command of commands) command.execute();
    expect(ids(board)).toEqual(['c1', 'c3', 'c4']);
    expect(board.get('c1').column).toBe('done');
  });

  it('the commands undo the same way as the board commands', () => {
    const board = new Board(cards());
    const move = commandFromAction(board, { type: 'move', cardId: 'c3', to: 'done' });
    const remove = commandFromAction(board, { type: 'remove', cardId: 'c2' });

    move.execute();
    remove.execute();
    remove.undo();
    move.undo();

    expect(board.list()).toEqual(cards());
  });

  it('throws on an unknown command type', () => {
    const board = new Board(cards());
    const rename = JSON.parse('{"type":"rename","cardId":"c1","title":"Read it twice"}') as BoardAction;

    expect(() => commandFromAction(board, rename)).toThrow('Unknown command type: rename');
    expect(board.list()).toEqual(cards());
  });
});
