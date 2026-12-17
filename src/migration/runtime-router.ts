import type { CourseRuntime } from '../application/course-runtime';
import type { MigrationStep } from './plan';

export interface RuntimeRouterOptions {
  legacy: CourseRuntime;
  next: CourseRuntime;
  plan: MigrationStep[];
}

const SCENARIOS = ['startLesson', 'completeExercise', 'getCourseOutline'] as const;

type Scenario = (typeof SCENARIOS)[number];

function isScenario(name: string): name is Scenario {
  return (SCENARIOS as readonly string[]).includes(name);
}

export function createRuntime({ legacy, next, plan }: RuntimeRouterOptions): CourseRuntime {
  const moved = new Set<Scenario>();
  const seen = new Set<string>();
  for (const step of plan) {
    if (!isScenario(step.scenario)) {
      throw new Error(`Unknown scenario in the plan: ${step.scenario}`);
    }
    if (seen.has(step.scenario)) {
      throw new Error(`Scenario listed twice in the plan: ${step.scenario}`);
    }
    seen.add(step.scenario);
    if (step.status === 'moved') moved.add(step.scenario);
  }
  const pick = (scenario: Scenario): CourseRuntime => (moved.has(scenario) ? next : legacy);
  const lessons = pick('startLesson');
  const exercises = pick('completeExercise');
  const outlines = pick('getCourseOutline');
  return {
    startLesson: (input) => lessons.startLesson(input),
    completeExercise: (input) => exercises.completeExercise(input),
    getCourseOutline: (input) => outlines.getCourseOutline(input),
  };
}
