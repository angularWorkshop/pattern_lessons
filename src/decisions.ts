export type Choice = 'strategy' | 'factory' | 'adapter' | 'parameter' | 'undecided';

export interface Decisions {
  pushlyProvider: Choice;
  studentDiscount: Choice;
  renewalDate: Choice;
}

export const decisions: Decisions = {
  pushlyProvider: 'adapter',
  studentDiscount: 'strategy',
  renewalDate: 'parameter',
};
