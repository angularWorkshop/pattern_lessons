import type { Enrollment } from './enrollment.js';

// TODO: give every function a name that says what it does for the rest of the app,
// then delete the comments that the new names make unnecessary. Behavior stays the same.

// takes a line from the export and makes an object
export function proc(s: string): Enrollment {
  // split by ;
  const a = s.split(';').map((x) => x.trim());
  if (a.length !== 4) throw new Error(`Bad enrollment line: ${s}`);
  // a[2] looks like 12/12
  const [d, t] = a[2]!.split('/').map(Number);
  return { student: a[0]!, courseId: a[1]!, done: d ?? 0, total: t ?? 0, finishedAt: a[3] || null };
}

// true if ok
export function chk(e: Enrollment): boolean {
  return e.total > 0 && e.done >= e.total && e.finishedAt !== null;
}

// line for the list
export function fmt(e: Enrollment): string {
  return `${e.student}: ${e.courseId}, finished ${e.finishedAt}`;
}

// main
export function run(data: string[]): string[] {
  const out: string[] = [];
  for (const s of data) {
    if (!s.trim()) continue;
    const e = proc(s);
    if (chk(e)) out.push(fmt(e));
  }
  return out;
}
