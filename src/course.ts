export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface Course {
  id: string;
  title: string;
  tags: string[];
  level: Level;
  hours: number;
}

export const catalog: Course[] = [
  { id: 'ts-basics', title: 'TypeScript Basics', tags: ['typescript'], level: 'beginner', hours: 8 },
  { id: 'patterns', title: 'Design Patterns', tags: ['patterns', 'typescript'], level: 'intermediate', hours: 24 },
  { id: 'patterns-pro', title: 'Patterns in Large Apps', tags: ['patterns', 'architecture'], level: 'advanced', hours: 30 },
  { id: 'vue-start', title: 'First Vue Screens', tags: ['vue'], level: 'beginner', hours: 12 },
  { id: 'testing', title: 'Testing Frontend Code', tags: ['testing', 'patterns'], level: 'beginner', hours: 6 },
  { id: 'rxjs', title: 'Streams with RxJS', tags: ['rxjs', 'angular'], level: 'advanced', hours: 16 },
];
