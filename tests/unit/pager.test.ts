import { Pager } from '../../src/pager.js';

function pagerWith(totalPages: number) {
  const onChange = vi.fn();
  const pager = new Pager(onChange);
  pager.setTotal(totalPages);
  return { pager, onChange };
}

describe('Pager', () => {
  it('goTo moves to an existing page and reports the change once', () => {
    const { pager, onChange } = pagerWith(5);

    pager.goTo(3);

    expect(pager.page).toBe(3);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('goTo ignores the current page and pages outside 1..totalPages', () => {
    const { pager, onChange } = pagerWith(5);

    pager.goTo(1);
    pager.goTo(0);
    pager.goTo(6);
    pager.goTo(2.5);

    expect(pager.page).toBe(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reset and setTotal change the page silently, setTotal keeps the page in range', () => {
    const { pager, onChange } = pagerWith(5);
    pager.goTo(4);
    onChange.mockClear();

    pager.setTotal(2);
    expect(pager.page).toBe(2);
    pager.setTotal(0);
    expect(pager.totalPages).toBe(1);
    pager.reset();

    expect(pager.page).toBe(1);
    expect(onChange).not.toHaveBeenCalled();
  });
});
