import { createChain } from '../../src/chain.js';
import type { RegistrationForm, Validator } from '../../src/registration.js';
import { createRegistrationValidator, emailFormat, passwordsMatch, requireFields } from '../../src/validators.js';

const valid: RegistrationForm = { name: 'Ann', email: 'ann@edutec.dev', password: 'secret123', confirmPassword: 'secret123' };

const fakeApi = (taken = false) => ({ isEmailTaken: vi.fn(async () => taken) });

describe('registration validators', () => {
  it('a valid form passes and the email is checked once', async () => {
    const api = fakeApi();

    await expect(createRegistrationValidator(api)(valid)).resolves.toEqual({ ok: true });
    expect(api.isEmailTaken).toHaveBeenCalledTimes(1);
  });

  it('an empty field fails as Required, name first', async () => {
    const validate = createRegistrationValidator(fakeApi());

    await expect(validate({ ...valid, name: ' ', email: '' })).resolves.toEqual({ ok: false, field: 'name', message: 'Required' });
    await expect(validate({ ...valid, password: '' })).resolves.toEqual({ ok: false, field: 'password', message: 'Required' });
  });

  it('the email is trimmed and lower-cased for the later steps, the original form stays as typed', async () => {
    const api = fakeApi();

    const input = { ...valid, email: '  Ann@EduTec.dev ' };
    await createRegistrationValidator(api)(input);

    expect(api.isEmailTaken).toHaveBeenCalledWith('ann@edutec.dev');
    expect(input.email).toBe('  Ann@EduTec.dev ');
  });

  it('format, password and confirmation errors come with their field', async () => {
    const validate = createRegistrationValidator(fakeApi());

    await expect(validate({ ...valid, email: 'ann.edutec.dev' })).resolves.toEqual({ ok: false, field: 'email', message: 'Invalid email' });
    await expect(validate({ ...valid, password: 'secret', confirmPassword: 'secret' })).resolves.toEqual({
      ok: false,
      field: 'password',
      message: 'Password must be at least 8 characters with a digit',
    });
    await expect(validate({ ...valid, password: 'longpassword', confirmPassword: 'longpassword' })).resolves.toMatchObject({ field: 'password' });
    await expect(validate({ ...valid, confirmPassword: 'secret124' })).resolves.toEqual({
      ok: false,
      field: 'confirmPassword',
      message: 'Passwords do not match',
    });
  });

  it('the server is not asked when an earlier step already failed', async () => {
    const api = fakeApi();

    await createRegistrationValidator(api)({ ...valid, confirmPassword: 'other1234' });

    expect(api.isEmailTaken).not.toHaveBeenCalled();
  });

  it('a registered email and a failed check are reported on the email field', async () => {
    await expect(createRegistrationValidator(fakeApi(true))(valid)).resolves.toEqual({
      ok: false,
      field: 'email',
      message: 'Email is already registered',
    });

    const broken = { isEmailTaken: vi.fn(() => Promise.reject(new Error('503'))) };
    await expect(createRegistrationValidator(broken)(valid)).resolves.toEqual({
      ok: false,
      field: 'email',
      message: 'Could not check email, try again',
    });
  });

  it('the ready steps work in a chain built from other steps', async () => {
    const noAdmins: Validator = async (form, next) =>
      form.name.toLowerCase() === 'admin' ? { ok: false, field: 'name', message: 'Name is reserved' } : next();
    const validate = createChain([requireFields, noAdmins, emailFormat, passwordsMatch]);

    await expect(validate({ ...valid, name: 'Admin' })).resolves.toEqual({ ok: false, field: 'name', message: 'Name is reserved' });
    await expect(validate({ ...valid, password: 'x', confirmPassword: 'x' })).resolves.toEqual({ ok: true });
  });
});
