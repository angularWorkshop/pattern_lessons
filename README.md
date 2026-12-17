# Rewrite a rigid modal into one assembled from slots

The old modal grew a flag for every new dialog: a second message, a danger button, a busy label, a hidden secondary button. Write a modal that knows only its frame (title, busy state, closing) and takes its body and footer from slots: ready nodes or render props that build nodes from the modal context. Then build the delete-lesson confirmation and the quiz result dialog from it.

## Files

- `src/modal.ts` — `createModal`: write it
- `src/lesson-modals.ts` — `confirmDeleteLesson` and `quizResult`: write them (the handler types are ready)
- `src/modal-types.ts` — `ModalView`, `ModalNode`, `Slot`, `ModalContext`, `text` and `button`, ready (do not change)
- `src/legacy-modal.ts` — the old modal with flags, ready (do not change)
- `tests/unit/modal.test.ts`, `tests/unit/lesson-modals.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
