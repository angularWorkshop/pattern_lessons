import type { CourseDtoV1, CourseDtoV2, HttpGet } from './widget-types';

// The old embeddable widget: loading, two API formats and both layouts in one function.
// Partner sites still run it. It is here to read, the new code does not use it.

export async function renderLegacyWidget(
  courseId: string,
  options: { api: string; baseUrl: string; layout: string },
  http: HttpGet,
): Promise<string[]> {
  let title = '';
  let lessons = 0;
  let minutes = 0;
  let priceText = 'Free';
  let level = '';

  if (options.api === 'v1') {
    const dto = (await http(`${options.baseUrl}/api/v1/courses/${courseId}`)) as CourseDtoV1;
    title = dto.name.trim();
    lessons = parseInt(dto.lesson_count, 10);
    const h = /(\d+)h/.exec(dto.duration);
    const m = /(\d+)m/.exec(dto.duration);
    minutes = (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
    if (dto.price_cents !== null) priceText = `${(dto.price_cents / 100).toFixed(2)} ${dto.currency ?? 'USD'}`;
    level = ['', 'Beginner', 'Intermediate', 'Advanced'][dto.difficulty] ?? '';
  } else {
    const body = (await http(`${options.baseUrl}/v2/courses/${courseId}?include=lessons`)) as { data: CourseDtoV2 };
    title = body.data.attributes.title;
    lessons = body.data.attributes.lessons.length;
    minutes = Math.ceil(body.data.attributes.durationSeconds / 60);
    if (body.data.attributes.price) {
      priceText = `${Number(body.data.attributes.price.value).toFixed(2)} ${body.data.attributes.price.currency}`;
    }
    level = body.data.attributes.level.charAt(0) + body.data.attributes.level.slice(1).toLowerCase();
  }

  const duration = minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
  const lines = [title, `${lessons} lessons, ${duration}`, priceText];
  if (options.layout === 'full') lines.push(`Level: ${level}`);
  return lines;
}
