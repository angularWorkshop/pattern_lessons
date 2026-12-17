export interface GoldenInput<I> {
  name: string;
  input: I;
}

export interface GoldenRecord<I> extends GoldenInput<I> {
  output: string;
}

export function recordGoldenMaster<I>(format: (input: I) => string, inputs: GoldenInput<I>[]): GoldenRecord<I>[] {
  const seen = new Set<string>();
  return inputs.map(({ name, input }) => {
    if (seen.has(name)) throw new Error(`Duplicate golden input name: ${name}`);
    seen.add(name);
    const copy = structuredClone(input);
    return { name, input: copy, output: format(structuredClone(copy)) };
  });
}

export function compareWithGoldenMaster<I>(format: (input: I) => string, master: GoldenRecord<I>[]): string[] {
  return master.filter((record) => format(structuredClone(record.input)) !== record.output).map((record) => record.name);
}
