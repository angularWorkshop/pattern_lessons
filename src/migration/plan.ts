export interface MigrationStep {
  scenario: string;
  status: 'moved' | 'planned';
}

export const migrationPlan: MigrationStep[] = [
  { scenario: 'getCourseOutline', status: 'moved' },
  { scenario: 'startLesson', status: 'planned' },
  { scenario: 'completeExercise', status: 'planned' },
];
