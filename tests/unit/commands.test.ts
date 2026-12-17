import { Board, type Card } from '../../src/board.js';
import { addCardCommand, moveCardCommand, removeCardCommand } from '../../src/commands.js';

const cards = (): Card[] => [
  { id: 'c1', title: 'Read the theory', column: 'todo' },
  { id: 'c2', title: 'Write the commands', column: 'todo' },
  { id: 'c3', title: 'Run the tests', column: 'doing' },
];

const ids = (board: Board) => board.list().map((card) => card.id);

describe('board commands', () => {
  it('creating a command does not change the board', () => {
    const board = new Board(cards());

    addCardCommand(board, { id: 'c4', title: 'Ship it', column: 'todo' });
    moveCardCommand(board, 'c1', 'done');
    removeCardCommand(board, 'c2');

    expect(board.list()).toEqual(cards());
  });

  it('addCardCommand adds the card to the end of the board and undo removes it', () => {
    const board = new Board(cards());
    const add = addCardCommand(board, { id: 'c4', title: 'Ship it', column: 'todo' });

    add.execute();
    expect(ids(board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(board.titles('todo')).toEqual(['Read the theory', 'Write the commands', 'Ship it']);

    add.undo();
    expect(board.list()).toEqual(cards());
  });

  it('removeCardCommand undo puts the card back at the same position', () => {
    const board = new Board(cards());
    const remove = removeCardCommand(board, 'c2');

    remove.execute();
    expect(ids(board)).toEqual(['c1', 'c3']);

    remove.undo();
    expect(board.list()).toEqual(cards());
  });

  it('moveCardCommand undo restores the column the card had when the move ran', () => {
    const board = new Board(cards());
    const toDoing = moveCardCommand(board, 'c1', 'doing');
    const toDone = moveCardCommand(board, 'c1', 'done');

    toDoing.execute();
    toDone.execute();
    expect(board.get('c1').column).toBe('done');

    toDone.undo();
    expect(board.get('c1').column).toBe('doing');
    toDoing.undo();
    expect(board.get('c1').column).toBe('todo');
  });

  it('a command can run again after undo', () => {
    const board = new Board(cards());
    const remove = removeCardCommand(board, 'c1');
    const move = moveCardCommand(board, 'c3', 'done');

    remove.execute();
    remove.undo();
    remove.execute();
    expect(ids(board)).toEqual(['c2', 'c3']);
    remove.undo();
    expect(ids(board)).toEqual(['c1', 'c2', 'c3']);

    move.execute();
    move.undo();
    move.execute();
    expect(board.get('c3').column).toBe('done');
    move.undo();
    expect(board.get('c3').column).toBe('doing');
  });
});
