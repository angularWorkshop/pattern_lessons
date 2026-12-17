import type { Course, Exercise, Section } from '../course';

type Configure<B> = (builder: B) => B;

// TODO: a test data builder. Defaults give a valid course, every step returns a new builder,
// and build() gives a fresh course with ids s1, s2… and e1, e2… across the whole course.

export class ExerciseBuilder {
  static create(): ExerciseBuilder {
    throw new Error('Not implemented: ExerciseBuilder.create');
  }

  withId(id: string): ExerciseBuilder {
    throw new Error(`Not implemented: withId (${id})`);
  }

  withTitle(title: string): ExerciseBuilder {
    throw new Error(`Not implemented: withTitle (${title})`);
  }

  done(score = 100): ExerciseBuilder {
    throw new Error(`Not implemented: done (${score})`);
  }

  skipped(): ExerciseBuilder {
    throw new Error('Not implemented: skipped');
  }

  build(nextId: () => string = () => 'e1'): Exercise {
    throw new Error(`Not implemented: build (${typeof nextId})`);
  }
}

export class SectionBuilder {
  static create(): SectionBuilder {
    throw new Error('Not implemented: SectionBuilder.create');
  }

  withTitle(title: string): SectionBuilder {
    throw new Error(`Not implemented: withTitle (${title})`);
  }

  withExercise(configure: Configure<ExerciseBuilder> = (e) => e): SectionBuilder {
    throw new Error(`Not implemented: withExercise (${typeof configure})`);
  }

  withExercises(count: number): SectionBuilder {
    throw new Error(`Not implemented: withExercises (${count})`);
  }

  build(id: string, nextExerciseId: () => string): Section {
    throw new Error(`Not implemented: build (${id}, ${typeof nextExerciseId})`);
  }
}

export class CourseBuilder {
  static create(): CourseBuilder {
    throw new Error('Not implemented: CourseBuilder.create');
  }

  withId(id: string): CourseBuilder {
    throw new Error(`Not implemented: withId (${id})`);
  }

  withTitle(title: string): CourseBuilder {
    throw new Error(`Not implemented: withTitle (${title})`);
  }

  withSection(configure: Configure<SectionBuilder> = (s) => s): CourseBuilder {
    throw new Error(`Not implemented: withSection (${typeof configure})`);
  }

  build(): Course {
    throw new Error('Not implemented: CourseBuilder.build');
  }
}

export function aCourse(): CourseBuilder {
  return CourseBuilder.create();
}
