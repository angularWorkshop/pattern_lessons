import type { LessonOutline, Originator } from '../../src/outline.js';
import { OutlineEditor } from '../../src/outline-editor.js';
import { SnapshotHistory } from '../../src/snapshot-history.js';

const lesson = (): LessonOutline => ({
  title: 'Memento',
  blocks: [{ id: 'b1', kind: 'heading', text: 'Why snapshots', tags: [] }],
});

const setup = (limit?: number) => {
  const editor = new OutlineEditor(lesson(), () => 0);
  const history = new SnapshotHistory(editor, limit);
  return { editor, history };
};

// Any object with save, restore and matches works with the history.
function counter() {
  let value = 0;
  const restore = vi.fn((snapshot: { label: string; value: number }) => {
    value = snapshot.value;
  });
  const originator: Originator<{ label: string; value: number }> = {
    save: (label) => ({ label, value }),
    restore,
    matches: (snapshot) => snapshot.value === value,
  };
  return {
    originator,
    restore,
    set: (next: number) => {
      value = next;
    },
    get: () => value,
  };
}

describe('SnapshotHistory', () => {
  it('starts with one snapshot labelled Opened and nothing to undo or redo', () => {
    const { history } = setup();

    expect(history.labels()).toEqual(['Opened']);
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });

  it('undo after record brings back the previous outline and returns true', () => {
    const { editor, history } = setup();

    editor.rename('Snapshots');
    expect(history.record('Rename')).toBe(true);
    expect(history.undo()).toBe(true);
    expect(editor.outline()).toEqual(lesson());
    expect(history.canRedo()).toBe(true);
  });

  it('undo and redo walk back and forth one snapshot at a time', () => {
    const { editor, history } = setup();

    editor.rename('Two');
    history.record('Rename');
    editor.tagBlock('b1', 'core');
    history.record('Tag');

    history.undo();
    history.undo();
    expect(editor.outline().title).toBe('Memento');
    expect(history.redo()).toBe(true);
    expect(editor.outline()).toEqual({ ...lesson(), title: 'Two' });
    expect(history.redo()).toBe(true);
    expect(editor.outline().blocks[0]?.tags).toEqual(['core']);
    expect(history.canRedo()).toBe(false);
  });

  it('undo at the first snapshot and redo at the last one return false and restore nothing', () => {
    const tracked = counter();
    const history = new SnapshotHistory(tracked.originator);

    expect(history.undo()).toBe(false);
    expect(history.redo()).toBe(false);
    expect(tracked.restore).not.toHaveBeenCalled();
  });

  it('works with any originator and restores exactly the saved snapshot', () => {
    const tracked = counter();
    const history = new SnapshotHistory(tracked.originator);

    tracked.set(5);
    history.record('Five');
    tracked.set(9);
    history.record('Nine');
    history.undo();

    expect(tracked.get()).toBe(5);
    expect(tracked.restore).toHaveBeenCalledTimes(1);
    expect(tracked.restore).toHaveBeenCalledWith({ label: 'Five', value: 5 });
  });

  it('a new record after undo drops the snapshots that could be redone', () => {
    const { editor, history } = setup();

    editor.rename('Two');
    history.record('Rename');
    editor.tagBlock('b1', 'core');
    history.record('Tag');
    history.undo();
    editor.editBlock('b1', 'Other text');
    history.record('Edit');

    expect(history.labels()).toEqual(['Opened', 'Rename', 'Edit']);
    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBe(false);
  });

  it('record without changes returns false and adds nothing', () => {
    const { editor, history } = setup();

    expect(history.record('Nothing')).toBe(false);
    editor.rename('Two');
    history.record('Rename');
    expect(history.record('Again')).toBe(false);
    expect(history.labels()).toEqual(['Opened', 'Rename']);
  });

  it('keeps at most limit snapshots and drops the oldest ones', () => {
    const { editor, history } = setup(3);

    for (const title of ['A', 'B', 'C', 'D']) {
      editor.rename(title);
      history.record(`Rename ${title}`);
    }

    expect(history.labels()).toEqual(['Rename B', 'Rename C', 'Rename D']);
    expect(history.undo()).toBe(true);
    expect(history.undo()).toBe(true);
    expect(history.undo()).toBe(false);
    expect(editor.outline().title).toBe('B');
  });

  it('a limit below 1 is an error', () => {
    const { originator } = counter();

    expect(() => new SnapshotHistory(originator, 0)).toThrow('History limit must be at least 1');
  });

  it('two histories do not share snapshots', () => {
    const first = setup();
    const otherEditor = new OutlineEditor({ title: 'Observer', blocks: [] }, () => 0);
    const other = new SnapshotHistory(otherEditor);

    first.editor.rename('Two');
    first.history.record('Rename');
    expect(other.labels()).toEqual(['Opened']);
    expect(other.canUndo()).toBe(false);

    otherEditor.rename('Mediator');
    other.record('Rename');
    other.undo();
    expect(otherEditor.outline()).toEqual({ title: 'Observer', blocks: [] });
  });
});
