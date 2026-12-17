import type { FactValue } from './rule.js';

export interface Student {
  id: string;
  plan: 'free' | 'pro' | 'team';
  completedExercises: number;
  totalExercises: number;
  mentorApproved: boolean;
}

// The only names a rule may use. Each fact is computed from the student.
export type FactRegistry = Record<string, (student: Student) => FactValue>;

export const capstoneFacts: FactRegistry = {
  plan: (student) => student.plan,
  progressPercent: (student) => Math.floor((student.completedExercises / student.totalExercises) * 100),
  mentorApproved: (student) => student.mentorApproved,
};

// The rule as the admin panel stores it.
export const capstoneRule = JSON.stringify({
  all: [
    { fact: 'progressPercent', op: '>=', value: 80, message: 'Finish at least 80% of the course' },
    {
      any: [
        { fact: 'plan', op: 'in', value: ['pro', 'team'], message: 'The capstone is part of the Pro and Team plans' },
        { fact: 'mentorApproved', op: '=', value: true, message: 'Ask your mentor to approve the capstone' },
      ],
    },
  ],
});
