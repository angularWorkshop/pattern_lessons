import type { LessonOutline } from '../../src/outline.js';
import { OutlineEditor } from '../../src/outline-editor.js';

const lesson = (): LessonOutline => ({
  title: 'Memento',
  blocks: [
    { id: 'b1', kind: 'heading', text: 'Why snapshots', tags: ['intro'] },
    { id: 'b2', kind: 'text', text: 'A snapshot keeps the state', tags: [] },
  ],
});

describe('OutlineEditor snapshots', () => {
  it('save gives a snapshot with the label and the time from the clock', () => {
    const editor = new OutlineEditor(lesson(), () => 1700);

    const snapshot = editor.save('Renamed');
    expect(snapshot.label).toBe('Renamed');
    expect(snapshot.takenAt).toBe(1700);
    expect(snapshot.state).toEqual(lesson());
  });

  it('a snapshot does not change when the outline is edited later, nested arrays included', () => {
    const editor = new OutlineEditor(lesson(), () => 0);
    const snapshot = editor.save('Before');

    editor.rename('Snapshots');
    editor.editBlock('b2', 'Changed');
    editor.tagBlock('b1', 'core');
    editor.addBlock({ id: 'b3', kind: 'quiz', text: 'Quiz', tags: [] });

    expect(snapshot.state).toEqual(lesson());
  });

  it('restore brings back the title and the blocks', () => {
    const editor = new OutlineEditor(lesson(), () => 0);
    const snapshot = editor.save('Before');

    editor.rename('Snapshots');
    editor.removeBlock('b2');
    editor.tagBlock('b1', 'core');
    editor.restore(snapshot);

    expect(editor.outline()).toEqual(lesson());
  });

  it('edits after restore do not leak into the snapshot, so it can be restored again', () => {
    const editor = new OutlineEditor(lesson(), () => 0);
    const snapshot = editor.save('Before');

    editor.restore(snapshot);
    editor.tagBlock('b1', 'core');
    editor.editBlock('b2', 'Changed');
    editor.restore(snapshot);

    expect(editor.outline()).toEqual(lesson());
    expect(snapshot.state.blocks[0]?.tags).toEqual(['intro']);
  });

  it('matches tells whether the outline is the same as in the snapshot', () => {
    const editor = new OutlineEditor(lesson(), () => 0);
    const snapshot = editor.save('Before');

    expect(editor.matches(snapshot)).toBe(true);
    editor.tagBlock('b1', 'core');
    expect(editor.matches(snapshot)).toBe(false);
    editor.restore(snapshot);
    expect(editor.matches(snapshot)).toBe(true);
  });
});
