// One check you write in tests/student/: a name and a function that receives the module under test.
// Inside run, use expect as in any Vitest test. A failed expect means the check caught a problem.
export interface StudentCase<Subject> {
  name: string;
  run: (subject: Subject) => void | Promise<void>;
}

// Runs every check against a subject and returns the names of the checks that failed.
export async function failingCases<Subject>(cases: StudentCase<Subject>[], subject: Subject): Promise<string[]> {
  const failed: string[] = [];
  for (const check of cases) {
    try {
      await check.run(subject);
    } catch {
      failed.push(check.name);
    }
  }
  return failed;
}
