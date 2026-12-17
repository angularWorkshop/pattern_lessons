import type { Analytics } from './analytics';

export async function reportLessonCompleted(
  analytics: Analytics,
  userId: string,
  lessonId: string,
): Promise<'sent' | 'failed'> {
  try {
    await analytics.identify(userId);
    await analytics.track('lesson_completed', { lessonId });
    return 'sent';
  } catch {
    return 'failed';
  }
}
