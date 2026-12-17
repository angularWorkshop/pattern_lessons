export class Pager {
  page = 1;
  totalPages = 1;

  constructor(private readonly onChange: () => void) {}

  goTo(page: number): void {
    if (!Number.isInteger(page) || page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.onChange();
  }

  reset(): void {
    this.page = 1;
  }

  setTotal(totalPages: number): void {
    this.totalPages = Math.max(1, totalPages);
    if (this.page > this.totalPages) this.page = this.totalPages;
  }
}
