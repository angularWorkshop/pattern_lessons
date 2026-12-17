import type { Course, Exercise, ExerciseStatus, Section } from '../course';

interface ExerciseDraft {
  id: string | null;
  title: string | null;
  status: ExerciseStatus;
  score: number | null;
}

export class ExerciseBuilder {
  private constructor(private readonly draft: ExerciseDraft) {}

  static create(): ExerciseBuilder {
    return new ExerciseBuilder({ id: null, title: null, status: 'todo', score: null });
  }

  withId(id: string): ExerciseBuilder {
    return new ExerciseBuilder({ ...this.draft, id });
  }

  withTitle(title: string): ExerciseBuilder {
    return new ExerciseBuilder({ ...this.draft, title });
  }

  done(score = 100): ExerciseBuilder {
    return new ExerciseBuilder({ ...this.draft, status: 'done', score });
  }

  skipped(): ExerciseBuilder {
    return new ExerciseBuilder({ ...this.draft, status: 'skipped', score: null });
  }

  build(nextId: () => string = () => 'e1'): Exercise {
    const id = this.draft.id ?? nextId();
    return { id, title: this.draft.title ?? `Exercise ${id}`, status: this.draft.status, score: this.draft.score };
  }
}

type Configure<B> = (builder: B) => B;

export class SectionBuilder {
  private constructor(
    private readonly title: string | null,
    private readonly exercises: ReadonlyArray<ExerciseBuilder>,
  ) {}

  static create(): SectionBuilder {
    return new SectionBuilder(null, []);
  }

  withTitle(title: string): SectionBuilder {
    return new SectionBuilder(title, this.exercises);
  }

  withExercise(configure: Configure<ExerciseBuilder> = (e) => e): SectionBuilder {
    return new SectionBuilder(this.title, [...this.exercises, configure(ExerciseBuilder.create())]);
  }

  withExercises(count: number): SectionBuilder {
    let next: SectionBuilder = this;
    for (let i = 0; i < count; i++) next = next.withExercise();
    return next;
  }

  build(id: string, nextExerciseId: () => string): Section {
    const exercises = this.exercises.length > 0 ? this.exercises : [ExerciseBuilder.create()];
    return {
      id,
      title: this.title ?? `Section ${id}`,
      exercises: exercises.map((e) => e.build(nextExerciseId)),
    };
  }
}

export class CourseBuilder {
  private constructor(
    private readonly id: string,
    private readonly title: string,
    private readonly sections: ReadonlyArray<SectionBuilder>,
  ) {}

  static create(): CourseBuilder {
    return new CourseBuilder('course-1', 'Test course', []);
  }

  withId(id: string): CourseBuilder {
    return new CourseBuilder(id, this.title, this.sections);
  }

  withTitle(title: string): CourseBuilder {
    return new CourseBuilder(this.id, title, this.sections);
  }

  withSection(configure: Configure<SectionBuilder> = (s) => s): CourseBuilder {
    return new CourseBuilder(this.id, this.title, [...this.sections, configure(SectionBuilder.create())]);
  }

  build(): Course {
    let exerciseCount = 0;
    const nextExerciseId = () => `e${++exerciseCount}`;
    const sections = this.sections.length > 0 ? this.sections : [SectionBuilder.create()];
    return {
      id: this.id,
      title: this.title,
      sections: sections.map((s, i) => s.build(`s${i + 1}`, nextExerciseId)),
    };
  }
}

export function aCourse(): CourseBuilder {
  return CourseBuilder.create();
}
