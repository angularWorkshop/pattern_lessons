import { indent, type CourseNode } from './course-node';
import { toPercent } from './percent';

// TODO: a single exercise of the course, done when its id is in the set.
export function createExercise(id: string, title: string): CourseNode {
  throw new Error('Not implemented: createExercise');
}

// TODO: a section or a topic: the same CourseNode interface, answered by asking its children.
export function createGroup(title: string, children: CourseNode[]): CourseNode {
  throw new Error('Not implemented: createGroup');
}
