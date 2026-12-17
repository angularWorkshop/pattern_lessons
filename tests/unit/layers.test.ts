import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');

function importsOf(layer: string): string[] {
  const dir = join(SRC, layer);
  return readdirSync(dir)
    .filter((name) => name.endsWith('.ts'))
    .flatMap((name) => {
      const text = readFileSync(join(dir, name), 'utf8');
      return [...text.matchAll(/from\s*['"]([^'"]+)['"]/g)].map((m) => `${layer}/${name} -> ${m[1] ?? ''}`);
    });
}

function outside(layer: string, allowed: string[]): string[] {
  return importsOf(layer).filter((line) => {
    const target = line.split(' -> ')[1] ?? '';
    return !target.startsWith('./') && !allowed.some((dir) => target.startsWith(`../${dir}/`));
  });
}

describe('the dependency rule', () => {
  it('domain and application do not import infrastructure, ui or migration', () => {
    expect(outside('domain', [])).toEqual([]);
    expect(outside('application', ['domain'])).toEqual([]);
  });

  it('infrastructure, ui and migration depend only inward', () => {
    expect(outside('infrastructure', ['application', 'domain'])).toEqual([]);
    expect(outside('ui', ['application', 'domain'])).toEqual([]);
    expect(outside('migration', ['application', 'domain'])).toEqual([]);
  });
});
