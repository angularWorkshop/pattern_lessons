export interface ProgressData {
  // Exercise ids of the course in course order.
  exerciseIds: string[];
  completed: string[];
  lastOpened: { id: string; at: number } | null;
}

export interface ProgressStore {
  read(): ProgressData;
  write(data: ProgressData): void;
}

export interface Clock {
  now(): number;
}

// Keeps the data in memory. read() returns the stored object as is: do not change it.
export function createMemoryStore(initial: ProgressData): ProgressStore {
  let data = initial;
  return {
    read: () => data,
    write(next) {
      data = next;
    },
  };
}
