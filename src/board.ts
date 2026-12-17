export type Column = 'todo' | 'doing' | 'done';

export interface Card {
  id: string;
  title: string;
  column: Column;
}

// Lesson todo board. Its methods change the board right away and remember nothing:
// undo and redo live in commands and in the history, not here.
export class Board {
  private cards: Card[];

  constructor(cards: Card[] = []) {
    this.cards = cards.map((card) => ({ ...card }));
  }

  list(): Card[] {
    return this.cards.map((card) => ({ ...card }));
  }

  titles(column: Column): string[] {
    return this.cards.filter((card) => card.column === column).map((card) => card.title);
  }

  get(id: string): Card {
    const card = this.cards.find((item) => item.id === id);
    if (!card) throw new Error(`Card not found: ${id}`);
    return { ...card };
  }

  insert(card: Card, index: number = this.cards.length): void {
    if (this.cards.some((item) => item.id === card.id)) throw new Error(`Card already exists: ${card.id}`);
    this.cards.splice(index, 0, { ...card });
  }

  remove(id: string): { card: Card; index: number } {
    const index = this.indexOf(id);
    const [card] = this.cards.splice(index, 1);
    return { card: { ...card! }, index };
  }

  setColumn(id: string, column: Column): void {
    this.cards[this.indexOf(id)]!.column = column;
  }

  rename(id: string, title: string): void {
    this.cards[this.indexOf(id)]!.title = title;
  }

  private indexOf(id: string): number {
    const index = this.cards.findIndex((item) => item.id === id);
    if (index === -1) throw new Error(`Card not found: ${id}`);
    return index;
  }
}
