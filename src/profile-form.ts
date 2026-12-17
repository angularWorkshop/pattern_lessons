import { MEMENTO_VERSION, type FormMemento, type ProfileValues } from './profile.js';

export class ProfileForm {
  private current: ProfileValues;

  constructor(initial: ProfileValues) {
    this.current = structuredClone(initial);
  }

  values(): ProfileValues {
    return structuredClone(this.current);
  }

  setName(name: string): void {
    this.current.name = name;
  }

  setBio(bio: string): void {
    this.current.bio = bio;
  }

  addLink(url: string): void {
    this.current.links.push(url);
  }

  removeLink(url: string): void {
    this.current.links = this.current.links.filter((link) => link !== url);
  }

  setNotify(channel: 'email' | 'push', on: boolean): void {
    this.current.notify[channel] = on;
  }

  snapshot(savedAt: number): FormMemento {
    return { version: MEMENTO_VERSION, savedAt, values: structuredClone(this.current) };
  }

  restore(memento: FormMemento): void {
    if (memento.version !== MEMENTO_VERSION) {
      throw new Error(`Unsupported draft version: ${memento.version}`);
    }
    this.current = structuredClone(memento.values);
  }
}
