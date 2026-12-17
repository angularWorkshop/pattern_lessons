import type { CodeChecker } from './code-checker';

export interface RunPanel {
  run(code: string): Promise<string>;
  tidy(code: string): Promise<string>;
}

export function createRunPanel(checker: CodeChecker): RunPanel {
  return {
    async run(code) {
      const result = await checker.check(code);
      if (result.failures.length === 0) {
        return `All ${result.total} checks passed`;
      }
      return `${result.passed} of ${result.total} checks passed: ${result.failures.join('; ')}`;
    },
    tidy(code) {
      return checker.format(code);
    },
  };
}
