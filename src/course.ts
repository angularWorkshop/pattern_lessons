export interface TopicOutline {
  id: string;
  exerciseIds: string[];
}

export interface CourseOutline {
  id: string;
  topics: TopicOutline[];
}

export const patternsCourse: CourseOutline = {
  id: 'patterns',
  topics: [
    { id: 't22', exerciseIds: ['e43', 'e44'] },
    { id: 't23', exerciseIds: ['e45'] },
  ],
};
