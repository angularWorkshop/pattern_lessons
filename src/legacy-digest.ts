import type { DigestInput } from './digest';

// Weekly progress email. Written in 2019, nobody remembers every rule. Do not change.
function ruDays(n: number) {
  if (n % 10 == 1 && n % 100 != 11) return 'день';
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'дня';
  return 'дней';
}

export function formatDigest(input: DigestInput): string {
  const ru = input.locale == 'ru';
  const lines: string[] = [];
  lines.push((ru ? 'Привет, ' : 'Hi, ') + input.learnerName + '!');
  if (input.courses.length == 0) lines.push(ru ? 'Курсов пока нет.' : 'No courses yet.');
  for (const c of input.courses) {
    const t = c.title.length > 30 ? c.title.slice(0, 29) + '…' : c.title;
    let p;
    if (c.total == 0) p = '—';
    else {
      const pct = Math.round((c.done / c.total) * 100);
      p = pct == 100 ? (ru ? '✓ пройден' : '✓ completed') : pct + '%';
    }
    const when = c.lastActivity == null ? (ru ? 'не начат' : 'not started') : c.lastActivity.slice(0, 10);
    lines.push('• ' + t + ': ' + p + ' (' + when + ')');
  }
  if (input.streakDays > 0) {
    const n = input.streakDays;
    lines.push(ru ? 'Серия: ' + n + ' ' + ruDays(n) : 'Streak: ' + n + (n == 1 ? ' day' : ' days'));
  }
  if (input.plan == 'free') lines.push(ru ? 'Оформите Pro, чтобы открыть все курсы.' : 'Go Pro to unlock every course.');
  return lines.join('\n');
}
