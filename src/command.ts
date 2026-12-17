// An action on the board as an object: it knows how to do itself and how to take itself back.
export interface Command {
  execute(): void;
  undo(): void;
}
