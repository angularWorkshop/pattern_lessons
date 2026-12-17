import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const LAYERS = ['domain', 'application', 'infrastructure', 'ui'] as const;

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : name.endsWith('.ts') ? [full] : [];
  });
}

const files = listFiles(SRC).map((full) => relative(SRC, full).split(sep).join('/'));

function layerOf(file: string): string {
  const [first] = file.split('/');
  return file.includes('/') ? (first ?? '') : file;
}

interface Edge {
  from: string;
  to: string;
}

const edges: Edge[] = files.flatMap((file) => {
  const text = readFileSync(join(SRC, file), 'utf8');
  const specs = [...text.matchAll(/(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) => m[1] ?? '');
  return specs.map((spec) => {
    const target = posix.normalize(posix.join(posix.dirname(file), spec)).replace(/\.(ts|js)$/, '');
    return { from: file, to: `${target}.ts` };
  });
});

function violations(fromLayer: string, allowed: string[]): string[] {
  return edges
    .filter((e) => layerOf(e.from) === fromLayer && !allowed.includes(layerOf(e.to)))
    .map((e) => `${e.from} -> ${e.to}`);
}

describe('layers and the dependency rule', () => {
  it('every source file sits in domain, application, infrastructure or ui, except main.ts', () => {
    const outside = files.filter((f) => f !== 'main.ts' && !LAYERS.some((layer) => f.startsWith(`${layer}/`)));
    expect(outside).toEqual([]);
  });

  it('domain imports nothing outside domain', () => {
    expect(violations('domain', ['domain'])).toEqual([]);
  });

  it('application imports only application and domain', () => {
    expect(violations('application', ['application', 'domain'])).toEqual([]);
  });

  it('ui does not import infrastructure', () => {
    expect(violations('ui', ['ui', 'application', 'domain'])).toEqual([]);
  });

  it('infrastructure does not import ui, and only main.ts is allowed to import everything', () => {
    expect(violations('infrastructure', ['infrastructure', 'application', 'domain'])).toEqual([]);
    expect(edges.filter((e) => e.to === 'main.ts').map((e) => e.from)).toEqual([]);
  });
});
