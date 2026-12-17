import { Board, type Card } from '../../src/board.js';
import type { Command } from '../../src/command.js';
import { addCardCommand, moveCardCommand, removeCardCommand } from '../../src/commands.js';
import { CommandHistory } from '../../src/history.js';

const cards = (): Card[] => [
  { id: 'c1', title: 'Read the theory', column: 'todo' },
  { id: 'c2', title: 'Write the commands', column: 'todo' },
  { id: 'c3', title: 'Run the tests', column: 'doing' },
];

const ids = (board: Board) => board.list().map((card) => card.id);

// A command that only counts its calls.
const spyCommand = () => ({ execute: vi.fn(), undo: vi.fn() });

describe('CommandHistory', () => {
  it('run executes the command once and does not undo it', () => {
    const history = new CommandHistory();
    const command = spyCommand();

    history.run(command);

    expect(command.execute).toHaveBeenCalledTimes(1);
    expect(command.undo).not.toHaveBeenCalled();
    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(false);
  });

  it('undo reverts only the last command and returns true', () => {
    const history = new CommandHistory();
    const first = spyCommand();
    const second = spyCommand();
    history.run(first);
    history.run(second);

    expect(history.undo()).toBe(true);

    expect(second.undo).toHaveBeenCalledTimes(1);
    expect(first.undo).not.toHaveBeenCalled();
    expect(history.canRedo()).toBe(true);
  });

  it('undo and redo walk through several steps on the board', () => {
    const board = new Board(cards());
    const history = new CommandHistory();
    history.run(addCardCommand(board, { id: 'c4', title: 'Ship it', column: 'todo' }));
    history.run(moveCardCommand(board, 'c1', 'doing'));
    history.run(removeCardCommand(board, 'c2'));
    const afterAll = board.list();

    history.undo();
    expect(ids(board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    history.undo();
    expect(board.get('c1').column).toBe('todo');
    history.undo();
    expect(board.list()).toEqual(cards());
    expect(history.canUndo()).toBe(false);

    expect(history.redo()).toBe(true);
    expect(history.redo()).toBe(true);
    expect(history.redo()).toBe(true);
    expect(board.list()).toEqual(afterAll);
    expect(history.canRedo()).toBe(false);
  });

  it('undo on an empty history returns false and changes nothing', () => {
    const board = new Board(cards());
    const history = new CommandHistory();

    expect(history.undo()).toBe(false);
    expect(board.list()).toEqual(cards());

    const command = spyCommand();
    history.run(command);
    expect(history.undo()).toBe(true);
    expect(history.undo()).toBe(false);
    expect(command.undo).toHaveBeenCalledTimes(1);
  });

  it('redo with nothing undone returns false', () => {
    const history = new CommandHistory();
    expect(history.redo()).toBe(false);

    const command = spyCommand();
    history.run(command);
    expect(history.redo()).toBe(false);

    history.undo();
    expect(history.redo()).toBe(true);
    expect(history.redo()).toBe(false);
    expect(command.execute).toHaveBeenCalledTimes(2);
  });

  it('a new command after undo drops the redo branch', () => {
    const board = new Board(cards());
    const history = new CommandHistory();
    history.run(moveCardCommand(board, 'c1', 'doing'));
    history.run(moveCardCommand(board, 'c1', 'done'));
    history.undo();
    expect(history.canRedo()).toBe(true);

    history.run(removeCardCommand(board, 'c2'));

    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBe(false);
    expect(board.get('c1').column).toBe('doing');
    expect(ids(board)).toEqual(['c1', 'c3']);
  });

  it('a command that fails is not recorded and keeps redo available', () => {
    const board = new Board(cards());
    const history = new CommandHistory();
    history.run(addCardCommand(board, { id: 'c4', title: 'Ship it', column: 'todo' }));
    history.run(moveCardCommand(board, 'c1', 'doing'));
    history.undo();

    expect(() => history.run(moveCardCommand(board, 'c9', 'done'))).toThrow('Card not found: c9');

    expect(history.canRedo()).toBe(true);
    history.undo();
    expect(board.list()).toEqual(cards());
    history.redo();
    history.redo();
    expect(board.get('c1').column).toBe('doing');
    expect(ids(board)).toEqual(['c1', 'c2', 'c3', 'c4']);
  });

  it('accepts any object with execute and undo', () => {
    const board = new Board(cards());
    const history = new CommandHistory();
    const renameCard = (id: string, title: string): Command => {
      let previous = '';
      return {
        execute() {
          previous = board.get(id).title;
          board.rename(id, title);
        },
        undo() {
          board.rename(id, previous);
        },
      };
    };

    history.run(renameCard('c3', 'Run the tests twice'));
    expect(board.get('c3').title).toBe('Run the tests twice');

    history.undo();
    expect(board.get('c3').title).toBe('Run the tests');
  });

  it('two histories do not share state', () => {
    const left = new CommandHistory();
    const right = new CommandHistory();
    const command = spyCommand();

    left.run(command);

    expect(right.canUndo()).toBe(false);
    expect(right.undo()).toBe(false);
    expect(command.undo).not.toHaveBeenCalled();
    expect(left.canUndo()).toBe(true);
  });
});
