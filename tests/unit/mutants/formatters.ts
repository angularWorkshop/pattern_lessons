import type { DigestInput } from '../../../src/digest';

interface Bugs {
  teensPlural?: boolean;
  floorPercent?: boolean;
  emptyCourse?: boolean;
  truncateAt30?: boolean;
  enNoUpsell?: boolean;
  notStartedDash?: boolean;
  enAlwaysDays?: boolean;
}

// Broken copies of the legacy formatter, one real bug each.
function broken(bugs: Bugs) {
  const ruDays = (n: number) => {
    if (n % 10 === 1 && (bugs.teensPlural || n % 100 !== 11)) return 'день';
    if (n % 10 >= 2 && n % 10 <= 4 && (bugs.teensPlural || n % 100 < 12 || n % 100 > 14)) return 'дня';
    return 'дней';
  };
  return (input: DigestInput): string => {
    const ru = input.locale === 'ru';
    const lines: string[] = [(ru ? 'Привет, ' : 'Hi, ') + input.learnerName + '!'];
    if (input.courses.length === 0) lines.push(ru ? 'Курсов пока нет.' : 'No courses yet.');
    for (const c of input.courses) {
      const long = bugs.truncateAt30 ? c.title.length >= 30 : c.title.length > 30;
      const t = long ? c.title.slice(0, 29) + '…' : c.title;
      let p: string;
      if (c.total === 0 && !bugs.emptyCourse) p = '—';
      else {
        const pct = (bugs.floorPercent ? Math.floor : Math.round)((c.done / c.total) * 100);
        p = pct === 100 ? (ru ? '✓ пройден' : '✓ completed') : pct + '%';
      }
      const notStarted = bugs.notStartedDash ? '—' : ru ? 'не начат' : 'not started';
      const when = c.lastActivity === null ? notStarted : c.lastActivity.slice(0, 10);
      lines.push('• ' + t + ': ' + p + ' (' + when + ')');
    }
    if (input.streakDays > 0) {
      const n = input.streakDays;
      lines.push(ru ? `Серия: ${n} ${ruDays(n)}` : `Streak: ${n}${n === 1 && !bugs.enAlwaysDays ? ' day' : ' days'}`);
    }
    if (input.plan === 'free' && (ru || !bugs.enNoUpsell)) {
      lines.push(ru ? 'Оформите Pro, чтобы открыть все курсы.' : 'Go Pro to unlock every course.');
    }
    return lines.join('\n');
  };
}

export const formatters = {
  'Russian plural for 11 to 14 days': broken({ teensPlural: true }),
  'percent rounded down': broken({ floorPercent: true }),
  'a course without exercises': broken({ emptyCourse: true }),
  'a title of exactly 30 characters cut': broken({ truncateAt30: true }),
  'no Pro offer in English': broken({ enNoUpsell: true }),
  'a dash instead of "not started"': broken({ notStartedDash: true }),
  '"days" for one day in English': broken({ enAlwaysDays: true }),
};
