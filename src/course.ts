export interface Course {
  id: string;
  title: string;
  lessonCount: number;
  price: number | null;
  updatedAt: Date;
}

export interface CourseDto {
  id: string;
  title: string;
  lessons_count: number;
  price_cents: number | null;
  updated_at: string;
}
