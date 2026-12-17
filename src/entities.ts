// A table of entities: every entity once, by id, and the order of ids.
export interface EntityTable<T extends { id: string }> {
  byId: Record<string, T>;
  ids: string[];
}

export interface Section {
  id: string;
  title: string;
  topicIds: string[];
}

export interface Topic {
  id: string;
  sectionId: string;
  title: string;
  exerciseIds: string[];
}

export interface Exercise {
  id: string;
  topicId: string;
  title: string;
  durationMinutes: number;
}

export interface NormalizedCourse {
  id: string;
  title: string;
  sections: EntityTable<Section>;
  topics: EntityTable<Topic>;
  exercises: EntityTable<Exercise>;
}
