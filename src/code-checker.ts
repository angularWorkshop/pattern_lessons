export interface CheckResult {
  passed: number;
  total: number;
  failures: string[];
}

export interface CodeChecker {
  check(code: string): Promise<CheckResult>;
  format(code: string): Promise<string>;
}

export type LoadCodeChecker = () => Promise<CodeChecker>;
