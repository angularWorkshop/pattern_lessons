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

  // TODO: a snapshot of the form as plain data that can go to storage and come back.
  snapshot(savedAt: number): FormMemento {
    throw new Error('Not implemented: snapshot');
  }

  restore(memento: FormMemento): void {
    throw new Error('Not implemented: restore');
  }
}
