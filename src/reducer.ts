import type { DashboardAction, DashboardState } from './types';

export const initialState: DashboardState = {
  status: 'idle',
  error: null,
  courses: {},
  order: [],
  filter: 'all',
};

// TODO: a pure function (state, action) => new state.
// Never change the old state. When an action changes nothing, return the same state object.
export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  throw new Error(`Not implemented: dashboardReducer (${action.type}, ${state.status})`);
}
