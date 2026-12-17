import { deepCopy } from './copy.js';
import type { PrototypeOverrides, TestUser, UserOverrides, UserPresets, UserPrototype } from './test-user.js';

function applyOverrides(prototype: UserPrototype, overrides: PrototypeOverrides): UserPrototype {
  const { settings, ...rest } = deepCopy(overrides);
  const result: UserPrototype = { ...deepCopy(prototype), ...rest };
  if (settings) {
    result.settings = {
      locale: settings.locale ?? result.settings.locale,
      notifications: { ...result.settings.notifications, ...settings.notifications },
    };
  }
  return result;
}

export function createUserPresets(): UserPresets {
  const prototypes = new Map<string, UserPrototype>();
  const counters = new Map<string, number>();

  function find(name: string): UserPrototype {
    const prototype = prototypes.get(name);
    if (!prototype) throw new Error(`Unknown preset "${name}"`);
    return prototype;
  }

  function add(name: string, prototype: UserPrototype): void {
    if (prototypes.has(name)) throw new Error(`Preset "${name}" is already registered`);
    prototypes.set(name, prototype);
  }

  return {
    register(name, prototype) {
      add(name, deepCopy(prototype));
    },
    extend(name, base, overrides) {
      add(name, applyOverrides(find(base), overrides));
    },
    create(name, overrides: UserOverrides = {}): TestUser {
      const { id, email, ...rest } = overrides;
      const user = applyOverrides(find(name), rest);
      const number = (counters.get(name) ?? 0) + 1;
      counters.set(name, number);
      return {
        id: id ?? `${name}-${number}`,
        email: email ?? `${name}-${number}@test.edutec.dev`,
        ...user,
      };
    },
    names() {
      return [...prototypes.keys()];
    },
  };
}
