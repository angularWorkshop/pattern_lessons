export type Role = 'student' | 'mentor' | 'admin';

export interface Subscription {
  plan: 'monthly' | 'yearly';
  renewsAt: Date;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
}

export interface UserSettings {
  locale: 'ru' | 'en';
  notifications: { email: boolean; push: boolean };
}

export interface TestUser {
  id: string;
  email: string;
  name: string;
  roles: Role[];
  createdAt: Date;
  subscription: Subscription | null;
  settings: UserSettings;
  progress: CourseProgress[];
}

/** A preset: everything a test user has, except the id and email given on creation. */
export type UserPrototype = Omit<TestUser, 'id' | 'email'>;

/** What may change in a preset. `settings` is merged field by field, everything else is replaced. */
export interface PrototypeOverrides {
  name?: string;
  roles?: Role[];
  createdAt?: Date;
  subscription?: Subscription | null;
  settings?: {
    locale?: UserSettings['locale'];
    notifications?: Partial<UserSettings['notifications']>;
  };
  progress?: CourseProgress[];
}

/** What a test may change in one user: the same as in a preset, plus id and email. */
export interface UserOverrides extends PrototypeOverrides {
  id?: string;
  email?: string;
}

export interface UserPresets {
  register(name: string, prototype: UserPrototype): void;
  extend(name: string, base: string, overrides: PrototypeOverrides): void;
  create(name: string, overrides?: UserOverrides): TestUser;
  names(): string[];
}
