export interface Exercise {
  id: string;
  title: string;
}

export interface Topic {
  id: string;
  title: string;
  exercises: Exercise[];
}

export interface Section {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Course {
  id: string;
  sections: Section[];
}

export type OutlineEntry = {
  kind: 'section' | 'topic' | 'exercise';
  id: string;
  title: string;
  // 0 for a section, 1 for a topic, 2 for an exercise.
  depth: number;
  // Titles of the parents, from the section down.
  path: string[];
};
