export type Choice = 'strategy' | 'factory' | 'adapter' | 'parameter' | 'undecided';

export interface Decisions {
  pushlyProvider: Choice;
  studentDiscount: Choice;
  renewalDate: Choice;
}

// TODO: once each change works, write down which tool it needed.
export const decisions: Decisions = {
  pushlyProvider: 'undecided',
  studentDiscount: 'undecided',
  renewalDate: 'undecided',
};
