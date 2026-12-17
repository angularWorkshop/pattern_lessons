// What the backend sends for one course. Fields can be null, numbers can come as strings.
export interface CourseDto {
  course_id: string | number | null;
  title: string | null;
  status: 'published' | 'coming_soon' | 'draft';
  is_free: boolean | null;
  price_rub: string | number | null;
  lessons_count: string | number | null;
  tags: string | null;
  starts_at: string | null;
}
