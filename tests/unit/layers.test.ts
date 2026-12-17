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

describe('the dependency rule', () => {
  it('application imports only application and domain', () => {
    const wrong = importsOf('application').filter((line) => {
      const target = line.split(' -> ')[1] ?? '';
      return !target.startsWith('./') && !target.startsWith('../domain/');
    });
    expect(wrong).toEqual([]);
  });

  it('domain imports nothing outside domain', () => {
    const wrong = importsOf('domain').filter((line) => !(line.split(' -> ')[1] ?? '').startsWith('./'));
    expect(wrong).toEqual([]);
  });
});
