import { describe, expect, it, vi } from 'vitest';
import { createReportAccessProxy } from '../../src/access-proxy';
import { AccessDeniedError, type AuditEntry, type Report, type ReportFormat, type User } from '../../src/report';
import { downloadReport } from '../../src/report-button';

function realGenerator() {
  return {
    generate: vi.fn(async (courseId: string, format: ReportFormat): Promise<Report> => ({ courseId, format, bytes: 2048 })),
  };
}

function setup(user: User | null) {
  const real = realGenerator();
  const session = { user };
  const audit = vi.fn((_entry: AuditEntry) => {});
  const proxy = createReportAccessProxy(real, () => session.user, audit);
  return { real, session, audit, proxy };
}

const premium: User = { id: 'u-1', plan: 'premium', role: 'student' };
const free: User = { id: 'u-2', plan: 'free', role: 'student' };

describe('createReportAccessProxy', () => {
  it('an allowed call goes to the real generator with the same arguments and result', async () => {
    const { real, proxy } = setup(premium);

    const report = await proxy.generate('patterns', 'pdf');

    expect(real.generate).toHaveBeenCalledTimes(1);
    expect(real.generate).toHaveBeenCalledWith('patterns', 'pdf');
    expect(report).toEqual({ courseId: 'patterns', format: 'pdf', bytes: 2048 });
    expect(report).toBe(await real.generate.mock.results[0]?.value);
  });

  it('a denied call throws AccessDeniedError and never reaches the real generator', async () => {
    const { real, proxy } = setup(free);

    const error = await proxy.generate('patterns', 'pdf').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AccessDeniedError);
    expect(error).toMatchObject({ reason: 'plan', message: 'Reports are available on the Premium plan' });
    expect(real.generate).not.toHaveBeenCalled();
  });

  it('a guest is denied without a call', async () => {
    const { real, proxy } = setup(null);

    await expect(proxy.generate('patterns', 'pdf')).rejects.toThrow('Sign in to download reports');
    expect(real.generate).not.toHaveBeenCalled();
  });

  it('the user is checked on every call, so an upgrade works at once', async () => {
    const { real, session, proxy } = setup(free);

    await expect(proxy.generate('patterns', 'pdf')).rejects.toThrow(AccessDeniedError);
    session.user = { ...free, plan: 'premium' };
    await expect(proxy.generate('patterns', 'pdf')).resolves.toMatchObject({ format: 'pdf' });
    session.user = null;
    await expect(proxy.generate('patterns', 'pdf')).rejects.toThrow('Sign in to download reports');

    expect(real.generate).toHaveBeenCalledTimes(1);
  });

  it('every attempt is written to the audit, allowed or not', async () => {
    const { audit, proxy } = setup(premium);

    await proxy.generate('patterns', 'pdf');
    await proxy.generate('vue', 'csv').catch(() => {});

    expect(audit.mock.calls.map(([entry]) => entry)).toEqual([
      { userId: 'u-1', courseId: 'patterns', format: 'pdf', allowed: true },
      { userId: 'u-1', courseId: 'vue', format: 'csv', allowed: false },
    ]);
  });

  it('an error of the real generator comes through unchanged', async () => {
    const { real, proxy } = setup(premium);
    const failure = new Error('Report service is down');
    real.generate.mockRejectedValueOnce(failure);

    await expect(proxy.generate('patterns', 'pdf')).rejects.toBe(failure);
  });
});

describe('the download button works with the proxy', () => {
  it('shows the download or the upgrade message', async () => {
    expect(await downloadReport(setup(premium).proxy, 'patterns', 'pdf')).toBe('Downloaded pdf (2048 bytes)');
    expect(await downloadReport(setup(premium).proxy, 'patterns', 'csv')).toBe(
      'Upgrade: CSV export is available on the Team plan',
    );
  });
});
