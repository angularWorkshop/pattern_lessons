import type { CourseTreeDto } from './course-tree';
import type { Exercise, NormalizedCourse, Section, Topic } from './entities';
import { createTable } from './entity-table';

export function normalizeCourse(dto: CourseTreeDto): NormalizedCourse {
  const sections: Section[] = [];
  const topics: Topic[] = [];
  const exercises: Exercise[] = [];
  const seen = new Set<string>();

  for (const section of dto.sections) {
    sections.push({ id: section.id, title: section.title, topicIds: section.topics.map((t) => t.id) });
    for (const topic of section.topics) {
      topics.push({
        id: topic.id,
        sectionId: section.id,
        title: topic.title,
        exerciseIds: topic.exercises.map((e) => e.id),
      });
      for (const exercise of topic.exercises) {
        if (seen.has(exercise.id)) throw new Error(`Duplicate exercise id: ${exercise.id}`);
        seen.add(exercise.id);
        exercises.push({ ...exercise, topicId: topic.id });
      }
    }
  }

  return {
    id: dto.id,
    title: dto.title,
    sections: createTable(sections),
    topics: createTable(topics),
    exercises: createTable(exercises),
  };
}
