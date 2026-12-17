export interface Course {
  id: string;
  title: string;
  locale: string;
}

export interface ClientConfig {
  baseUrl: string;
  fetchCourse: (url: string) => Promise<Course>;
  locale?: string;
}
