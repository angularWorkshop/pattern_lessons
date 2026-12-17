import { createRestSubmissionRepository } from '../src/adapters/rest-submission-repository';
import { createFakeSubmissionApi } from '../src/testing/fake-submission-api';
import { createInMemorySubmissionRepository } from '../src/testing/in-memory-submission-repository';
import type { RepositoryFactory } from './contract';

const API = 'https://api.example.com';

export const implementations: [string, RepositoryFactory][] = [
  ['in-memory', (seed) => createInMemorySubmissionRepository(seed)],
  ['REST adapter', (seed) => createRestSubmissionRepository(API, createFakeSubmissionApi(API, seed))],
];
