import type { ClientConfig, Course } from './course.js';

const defaults = { locale: 'en' };
const cache = new Map<string, Course>();

export class CourseClient {
  private readonly config: Required<ClientConfig>;
  private requests = 0;

  constructor(config: ClientConfig) {
    this.config = Object.assign(defaults, config);
  }

  get locale(): string {
    return this.config.locale;
  }

  async getCourse(id: string): Promise<Course> {
    const cached = cache.get(id);
    if (cached) {
      return cached;
    }
    this.requests += 1;
    const course = await this.config.fetchCourse(`${this.config.baseUrl}/courses/${id}?locale=${this.config.locale}`);
    cache.set(id, course);
    return course;
  }

  requestCount(): number {
    return this.requests;
  }
}
