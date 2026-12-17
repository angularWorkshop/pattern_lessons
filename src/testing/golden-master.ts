export interface GoldenInput<I> {
  name: string;
  input: I;
}

export interface GoldenRecord<I> extends GoldenInput<I> {
  output: string;
}

// TODO: run the formatter on every input and keep the name, a copy of the input and the output.
export function recordGoldenMaster<I>(format: (input: I) => string, inputs: GoldenInput<I>[]): GoldenRecord<I>[] {
  throw new Error(`Not implemented: recordGoldenMaster (${typeof format}, ${inputs.length})`);
}

// TODO: names of the records where the formatter now prints something else.
export function compareWithGoldenMaster<I>(format: (input: I) => string, master: GoldenRecord<I>[]): string[] {
  throw new Error(`Not implemented: compareWithGoldenMaster (${typeof format}, ${master.length})`);
}
