import { indent, type CourseNode } from './course-node';
import { toPercent } from './percent';

export function createExercise(id: string, title: string): CourseNode {
  return {
    title,
    progress(done) {
      return { done: done.has(id) ? 1 : 0, total: 1 };
    },
    firstUnfinished(done) {
      return done.has(id) ? null : { id, title };
    },
    outline(done, depth) {
      return [`${indent(depth)}[${done.has(id) ? 'x' : ' '}] ${title}`];
    },
  };
}

export function createGroup(title: string, children: CourseNode[]): CourseNode {
  const group: CourseNode = {
    title,
    progress(done) {
      let finished = 0;
      let total = 0;
      for (const child of children) {
        const part = child.progress(done);
        finished += part.done;
        total += part.total;
      }
      return { done: finished, total };
    },
    firstUnfinished(done) {
      for (const child of children) {
        const next = child.firstUnfinished(done);
        if (next !== null) return next;
      }
      return null;
    },
    outline(done, depth) {
      const progress = group.progress(done);
      const header = `${indent(depth)}${title} ${progress.done}/${progress.total} (${toPercent(progress)}%)`;
      return [header, ...children.flatMap((child) => child.outline(done, depth + 1))];
    },
  };

  return group;
}
