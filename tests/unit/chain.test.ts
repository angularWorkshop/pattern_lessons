import { createChain } from '../../src/chain.js';
import type { RegistrationForm, Validator } from '../../src/registration.js';

const form: RegistrationForm = { name: 'Ann', email: 'ann@edutec.dev', password: 'secret123', confirmPassword: 'secret123' };

const passing = (log: string[], name: string): Validator => (input, next) => {
  log.push(name);
  return next();
};

describe('createChain', () => {
  it('an empty chain says the form is valid', async () => {
    await expect(createChain([])(form)).resolves.toEqual({ ok: true });
  });

  it('runs the steps in order and returns ok after the last one', async () => {
    const log: string[] = [];
    const validate = createChain([passing(log, 'first'), passing(log, 'second'), passing(log, 'third')]);

    await expect(validate(form)).resolves.toEqual({ ok: true });
    expect(log).toEqual(['first', 'second', 'third']);
  });

  it('a step that returns a failure stops the chain', async () => {
    const log: string[] = [];
    const stop: Validator = async () => ({ ok: false, field: 'name', message: 'Too short' });
    const validate = createChain([passing(log, 'first'), stop, passing(log, 'never')]);

    await expect(validate(form)).resolves.toEqual({ ok: false, field: 'name', message: 'Too short' });
    expect(log).toEqual(['first']);
  });

  it('a step can pass a changed copy of the form to the next steps', async () => {
    const seen: string[] = [];
    const rename: Validator = (input, next) => next({ ...input, name: 'Ann Lee' });
    const look: Validator = (input, next) => {
      seen.push(input.name);
      return next();
    };

    await createChain([look, rename, look])(form);

    expect(seen).toEqual(['Ann', 'Ann Lee']);
    expect(form.name).toBe('Ann');
  });

  it('calling next twice in one step is an error', async () => {
    const twice: Validator = async (input, next) => {
      await next();
      return next();
    };

    await expect(createChain([twice])(form)).rejects.toThrow('next() called more than once');
  });

  it('one chain can validate many forms: each run starts from the first step', async () => {
    const log: string[] = [];
    const validate = createChain([passing(log, 'a'), passing(log, 'b')]);

    await validate(form);
    await validate(form);

    expect(log).toEqual(['a', 'b', 'a', 'b']);
  });
});
