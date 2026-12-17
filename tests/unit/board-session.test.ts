import { Board, type Card } from '../../src/board.js';
import type { BoardAction } from '../../src/board-action.js';
import { BoardSession, restoreSession } from '../../src/board-session.js';
import { HISTORY_KEY, createMemoryStorage } from '../../src/storage.js';

const cards = (): Card[] => [
  { id: 'c1', title: 'Read the theory', column: 'todo' },
  { id: 'c2', title: 'Write the commands', column: 'todo' },
  { id: 'c3', title: 'Run the tests', column: 'doing' },
];

const ids = (board: Board) => board.list().map((card) => card.id);

const addShip: BoardAction = { type: 'add', card: { id: 'c4', title: 'Ship it', column: 'todo' } };
const moveC1: BoardAction = { type: 'move', cardId: 'c1', to: 'doing' };
const removeC2: BoardAction = { type: 'remove', cardId: 'c2' };

// The first run of the app: a session over a fresh board that has seen three actions.
function firstRun() {
  const storage = createMemoryStorage();
  const session = new BoardSession(new Board(cards()), storage);
  session.run(addShip);
  session.run(moveC1);
  session.run(removeC2);
  return { storage, session };
}

const savedJson = (storage: { getItem(key: string): string | null }) => JSON.parse(storage.getItem(HISTORY_KEY) ?? 'null');

describe('BoardSession', () => {
  it('run changes the board right away and does not write to the storage', () => {
    const storage = createMemoryStorage();
    const setItem = vi.spyOn(storage, 'setItem');
    const session = new BoardSession(new Board(cards()), storage);

    session.run(addShip);
    session.run(moveC1);

    expect(ids(session.board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(session.board.get('c1').column).toBe('doing');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('save writes the actions, not the cards, as JSON under the history key', () => {
    const { storage, session } = firstRun();
    const setItem = vi.spyOn(storage, 'setItem');

    session.save();

    expect(setItem).toHaveBeenCalledTimes(1);
    expect(setItem.mock.calls[0]?.[0]).toBe(HISTORY_KEY);
    expect(savedJson(storage)).toEqual({ done: [addShip, moveC1, removeC2], undone: [] });
  });

  it('an action that fails is neither applied nor saved', () => {
    const { storage, session } = firstRun();

    expect(() => session.run({ type: 'move', cardId: 'c9', to: 'done' })).toThrow('Card not found: c9');
    session.save();

    expect(savedJson(storage).done).toEqual([addShip, moveC1, removeC2]);
  });
});

describe('restoreSession', () => {
  it('a new session gets the same board by replaying the saved actions', () => {
    const { storage, session } = firstRun();
    session.save();

    const restored = restoreSession(cards(), storage);

    expect(restored.board).not.toBe(session.board);
    expect(restored.board.list()).toEqual(session.board.list());
  });

  it('replays the actions on the initial cards it is given', () => {
    const { storage, session } = firstRun();
    session.save();
    const renamed = cards().map((card) => (card.id === 'c3' ? { ...card, title: 'Run the tests twice' } : card));

    const restored = restoreSession(renamed, storage);

    expect(restored.board.titles('doing')).toEqual(['Read the theory', 'Run the tests twice']);
    expect(ids(restored.board)).toEqual(['c1', 'c3', 'c4']);
  });

  it('undo after restore steps back past the restart to the initial cards', () => {
    const { storage, session } = firstRun();
    session.save();
    const restored = restoreSession(cards(), storage);

    expect(restored.undo()).toBe(true);
    expect(ids(restored.board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(restored.undo()).toBe(true);
    expect(restored.undo()).toBe(true);
    expect(restored.board.list()).toEqual(cards());
    expect(restored.undo()).toBe(false);
  });

  it('saving after undo keeps the redo branch, next redo first', () => {
    const { storage, session } = firstRun();
    session.undo();
    session.undo();
    session.save();

    expect(savedJson(storage)).toEqual({ done: [addShip], undone: [moveC1, removeC2] });

    const restored = restoreSession(cards(), storage);
    expect(restored.board.list()).toEqual(session.board.list());
    expect(restored.redo()).toBe(true);
    expect(restored.board.get('c1').column).toBe('doing');
    expect(ids(restored.board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(restored.redo()).toBe(true);
    expect(ids(restored.board)).toEqual(['c1', 'c3', 'c4']);
    expect(restored.redo()).toBe(false);
  });

  it('a new action after restore drops the restored redo branch', () => {
    const { storage, session } = firstRun();
    session.undo();
    session.save();
    const restored = restoreSession(cards(), storage);

    restored.run({ type: 'move', cardId: 'c3', to: 'done' });
    restored.save();

    expect(restored.redo()).toBe(false);
    expect(savedJson(storage)).toEqual({
      done: [addShip, moveC1, { type: 'move', cardId: 'c3', to: 'done' }],
      undone: [],
    });
  });

  it('nothing saved and an empty saved history both give the initial board', () => {
    const fresh = restoreSession(cards(), createMemoryStorage());
    expect(fresh.board.list()).toEqual(cards());
    expect(fresh.undo()).toBe(false);
    expect(fresh.redo()).toBe(false);

    const empty = restoreSession(cards(), createMemoryStorage({ [HISTORY_KEY]: '{"done":[],"undone":[]}' }));
    expect(empty.board.list()).toEqual(cards());
    expect(empty.undo()).toBe(false);
    expect(empty.redo()).toBe(false);
  });

  it('broken JSON or a wrong shape throws and leaves the storage as it was', () => {
    for (const broken of ['{"done":[', '"done"', 'null', '{"done":5,"undone":[]}', '{"done":[]}']) {
      const storage = createMemoryStorage({ [HISTORY_KEY]: broken });
      const setItem = vi.spyOn(storage, 'setItem');

      expect(() => restoreSession(cards(), storage)).toThrow('Saved history is corrupted');
      expect(storage.getItem(HISTORY_KEY)).toBe(broken);
      expect(setItem).not.toHaveBeenCalled();
    }
  });

  it('an unknown command type in the saved history throws', () => {
    const json = JSON.stringify({ done: [addShip, { type: 'rename', cardId: 'c1', title: 'Read it twice' }], undone: [] });
    const storage = createMemoryStorage({ [HISTORY_KEY]: json });

    expect(() => restoreSession(cards(), storage)).toThrow('Unknown command type: rename');
    expect(storage.getItem(HISTORY_KEY)).toBe(json);
  });

  it('restoring twice gives two independent boards and does not write to the storage', () => {
    const { storage, session } = firstRun();
    session.undo();
    session.save();
    const initial = cards();
    const setItem = vi.spyOn(storage, 'setItem');

    const first = restoreSession(initial, storage);
    const second = restoreSession(initial, storage);
    first.undo();
    first.run({ type: 'remove', cardId: 'c1' });

    expect(setItem).not.toHaveBeenCalled();
    expect(initial).toEqual(cards());
    expect(ids(first.board)).toEqual(['c2', 'c3', 'c4']);
    expect(ids(second.board)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(second.board.get('c1').column).toBe('doing');
    expect(second.redo()).toBe(true);
    expect(ids(second.board)).toEqual(['c1', 'c3', 'c4']);
  });
});
