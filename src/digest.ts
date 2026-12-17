export interface CourseLine {
  title: string;
  done: number;
  total: number;
  lastActivity: string | null;
}

export interface DigestInput {
  learnerName: string;
  locale: 'ru' | 'en';
  plan: 'free' | 'pro';
  streakDays: number;
  courses: CourseLine[];
}
