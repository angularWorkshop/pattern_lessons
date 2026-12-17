import { compareWithGoldenMaster, recordGoldenMaster } from '../../src/testing/golden-master';

interface Price {
  cents: number;
  currency: string;
}

const formatPrice = (price: Price) => `${(price.cents / 100).toFixed(2)} ${price.currency}`;
const inputs = [
  { name: 'dollars', input: { cents: 4900, currency: 'USD' } },
  { name: 'zero', input: { cents: 0, currency: 'EUR' } },
];

describe('golden master tools', () => {
  it('records the name, the input and the output of every input in order', () => {
    expect(recordGoldenMaster(formatPrice, inputs)).toEqual([
      { name: 'dollars', input: { cents: 4900, currency: 'USD' }, output: '49.00 USD' },
      { name: 'zero', input: { cents: 0, currency: 'EUR' }, output: '0.00 EUR' },
    ]);
  });

  it('keeps its own copy of every input', () => {
    const own = [{ name: 'a', input: { cents: 100, currency: 'USD' } }];
    const master = recordGoldenMaster((p: Price) => {
      const text = formatPrice(p);
      p.cents = -1;
      return text;
    }, own);
    own[0]!.input.cents = 999;
    expect(master[0]).toEqual({ name: 'a', input: { cents: 100, currency: 'USD' }, output: '1.00 USD' });
  });

  it('refuses two inputs with the same name', () => {
    expect(() => recordGoldenMaster(formatPrice, [...inputs, { name: 'zero', input: { cents: 1, currency: 'USD' } }])).toThrow(
      'Duplicate golden input name: zero',
    );
  });

  it('compares a formatter with the master and names the inputs that differ', () => {
    const master = recordGoldenMaster(formatPrice, inputs);
    expect(compareWithGoldenMaster(formatPrice, master)).toEqual([]);
    const rounded = (price: Price) => `${Math.round(price.cents / 100)} ${price.currency}`;
    expect(compareWithGoldenMaster(rounded, master)).toEqual(['dollars', 'zero']);
    const euroBroken = (price: Price) => (price.currency === 'EUR' ? 'free' : formatPrice(price));
    expect(compareWithGoldenMaster(euroBroken, master)).toEqual(['zero']);
  });

  it('a formatter that changes its input cannot spoil the master', () => {
    const master = recordGoldenMaster(formatPrice, inputs);
    const changing = (price: Price) => {
      const text = formatPrice(price);
      price.cents += 1;
      return text;
    };
    expect(compareWithGoldenMaster(changing, master)).toEqual([]);
    expect(compareWithGoldenMaster(changing, master)).toEqual([]);
  });
});
