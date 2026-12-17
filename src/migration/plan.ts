export interface MigrationStep {
  scenario: string;
  status: 'moved' | 'planned';
}

// TODO: list the runtime scenarios in the order they move to the new runtime,
// and mark the one that the slice already covers.
export const migrationPlan: MigrationStep[] = [];
