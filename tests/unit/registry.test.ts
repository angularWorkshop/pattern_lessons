import { createRegistry } from '../../src/registry.js';

interface TestServices {
  greeting: { text: string };
  counter: { value: number };
}

describe('createRegistry', () => {
  it('get returns the very object that was registered', () => {
    const registry = createRegistry<TestServices>();
    const greeting = { text: 'hi' };
    registry.register('greeting', greeting);
    expect(registry.get('greeting')).toBe(greeting);
  });

  it('getting a service that was not registered is an error', () => {
    const registry = createRegistry<TestServices>();
    registry.register('greeting', { text: 'hi' });
    expect(() => registry.get('counter')).toThrow('Service "counter" is not registered');
  });

  it('registering the same key twice is an error, the first service stays', () => {
    const registry = createRegistry<TestServices>();
    const first = { value: 1 };
    registry.register('counter', first);
    expect(() => registry.register('counter', { value: 2 })).toThrow('Service "counter" is already registered');
    expect(registry.get('counter')).toBe(first);
  });

  it('two registries do not share services', () => {
    const a = createRegistry<TestServices>();
    const b = createRegistry<TestServices>();
    a.register('greeting', { text: 'from a' });
    expect(() => b.get('greeting')).toThrow('Service "greeting" is not registered');
    b.register('greeting', { text: 'from b' });
    expect(a.get('greeting').text).toBe('from a');
    expect(b.get('greeting').text).toBe('from b');
  });
});
