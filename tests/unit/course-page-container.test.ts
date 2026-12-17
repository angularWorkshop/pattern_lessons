import { describe, expect, it, vi } from 'vitest';
import { loadCoursePage, openCoursePage } from '../../src/course-page-container';
import type { CourseRepository, CourseSummary, ProgressByCourse } from '../../src/courses';
import { CoursePage } from '../../src/legacy-course-page';

const courses: CourseSummary[] = [
  { id: 'ts', title: 'TypeScript' },
  { id: 'patterns', title: 'Design Patterns' },
];

function repository(list: () => Promise<CourseSummary[]>, progress: () => Promise<ProgressByCourse>) {
  return {
    list: vi.fn(list),
    progressFor: vi.fn((_userId: string) => progress()),
  } satisfies CourseRepository;
}

const ok = () => repository(async () => courses, async () => ({ patterns: 50 }));

describe('loadCoursePage', () => {
  it('asks the repository once for the list and once for the progress of the user', async () => {
    const repo = ok();

    await loadCoursePage({ repository: repo, userId: 'u-7' }, '');

    expect(repo.list).toHaveBeenCalledTimes(1);
    expect(repo.progressFor).toHaveBeenCalledTimes(1);
    expect(repo.progressFor).toHaveBeenCalledWith('u-7');
  });

  it('starts both requests before either of them answers', async () => {
    let answerList!: (value: CourseSummary[]) => void;
    const repo = repository(
      () => new Promise((resolve) => (answerList = resolve)),
      async () => ({}),
    );

    const loading = loadCoursePage({ repository: repo, userId: 'u-1' }, '');
    expect(repo.progressFor).toHaveBeenCalledTimes(1);
    answerList(courses);

    await expect(loading).resolves.toMatchObject({ failed: false });
  });

  it('passes the raw data and the query as props without formatting them', async () => {
    const result = await loadCoursePage({ repository: ok(), userId: 'u-1' }, ' pat ');

    expect(result).toEqual({ courses, progressByCourse: { patterns: 50 }, query: ' pat ', failed: false });
  });

  it('turns a failure of either request into failed props instead of throwing', async () => {
    const listFails = repository(async () => Promise.reject(new Error('500')), async () => ({}));
    const progressFails = repository(async () => courses, async () => Promise.reject(new Error('401')));
    const failed = { courses: [], progressByCourse: {}, query: 'x', failed: true };

    await expect(loadCoursePage({ repository: listFails, userId: 'u' }, 'x')).resolves.toEqual(failed);
    await expect(loadCoursePage({ repository: progressFails, userId: 'u' }, 'x')).resolves.toEqual(failed);
  });
});

describe('openCoursePage', () => {
  it('shows the same page as the old CoursePage', async () => {
    for (const query of ['', 'type', 'nothing']) {
      const repo = ok();
      const before = await new CoursePage(repo, 'u-1').render(query);

      expect(await openCoursePage({ repository: repo, userId: 'u-1' }, query)).toEqual(before);
    }

    const broken = repository(async () => Promise.reject(new Error('500')), async () => ({}));
    expect(await openCoursePage({ repository: broken, userId: 'u' }, '')).toEqual(
      await new CoursePage(broken, 'u').render(''),
    );
  });
});
