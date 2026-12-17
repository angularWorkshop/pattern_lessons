// TODO: the pager of the search screen. It keeps the current page inside 1..totalPages
// and reports through onChange only when the user moves to another page.
export class Pager {
  page = 1;
  totalPages = 1;

  constructor(private readonly onChange: () => void) {}

  goTo(page: number): void {
    throw new Error('Not implemented: Pager.goTo');
  }

  reset(): void {
    throw new Error('Not implemented: Pager.reset');
  }

  setTotal(totalPages: number): void {
    throw new Error('Not implemented: Pager.setTotal');
  }
}
