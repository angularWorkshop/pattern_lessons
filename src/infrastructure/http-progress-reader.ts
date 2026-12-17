import type { ProgressReader } from '../application/ports';
import type { FetchFn } from './http';

interface ProgressDto {
  student_id: string;
  student_name: string;
  course_id: string;
  course_title: string;
  completed: number;
  total: number;
  final_project_passed: boolean;
}

export function createHttpProgressReader(fetchFn: FetchFn, apiUrl: string): ProgressReader {
  return {
    async get(studentId, courseId) {
      const response = await fetchFn(`${apiUrl}/students/${studentId}/progress/${courseId}`);
      if (response.status === 404) return null;
      if (response.status !== 200) throw new Error(`Progress API responded with ${response.status}`);
      const dto = (await response.json()) as ProgressDto;
      return {
        studentId: dto.student_id,
        studentName: dto.student_name,
        courseId: dto.course_id,
        courseTitle: dto.course_title,
        completedExercises: dto.completed,
        totalExercises: dto.total,
        finalProjectPassed: dto.final_project_passed,
      };
    },
  };
}
