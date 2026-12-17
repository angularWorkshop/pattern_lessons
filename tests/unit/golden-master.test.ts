import type { DigestInput } from '../../src/digest';
import { formatEnglishDigest } from '../../src/digest/en-digest';
import { digestRouter, formatDigest } from '../../src/digest/index';
import { compareWithGoldenMaster, type GoldenRecord } from '../../src/testing/golden-master';
import recorded from '../golden/digest.master.json';

const master = recorded as GoldenRecord<DigestInput>[];
const english = master.filter((record) => record.input.locale === 'en');

describe('the golden master recorded from the legacy formatter', () => {
  it('the routed formatter prints exactly the master on every input', () => {
    expect(compareWithGoldenMaster(formatDigest, master)).toEqual([]);
  });

  it('the new English formatter alone prints the master on every English input', () => {
    expect(english.length).toBeGreaterThan(0);
    expect(compareWithGoldenMaster(formatEnglishDigest, english)).toEqual([]);
  });

  it('English inputs go to the new formatter, all others stay on legacy', () => {
    expect(master.map((record) => [record.input.locale, digestRouter.routeFor(record.input)])).toEqual(
      master.map((record) => [record.input.locale, record.input.locale === 'en' ? 'english' : 'legacy']),
    );
  });
});
