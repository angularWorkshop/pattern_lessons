// TODO: describe what the use cases need from the outside world, in the application's own terms:
// get a course by id, load and save a student's progress in a course, and know the current time.
// Methods that reach the network or storage return a Promise.

export interface CourseCatalog {}

export interface ProgressStore {}

export interface Clock {}

export interface RuntimePorts {
  catalog: CourseCatalog;
  progress: ProgressStore;
  clock: Clock;
}
