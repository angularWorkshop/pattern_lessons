// The course as the API returns it: a tree of sections, topics and exercises.
export interface ExerciseDto {
  id: string;
  title: string;
  durationMinutes: number;
}

export interface TopicDto {
  id: string;
  title: string;
  exercises: ExerciseDto[];
}

export interface SectionDto {
  id: string;
  title: string;
  topics: TopicDto[];
}

export interface CourseTreeDto {
  id: string;
  title: string;
  sections: SectionDto[];
}
