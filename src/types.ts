export type TopicId =
  | 'page-1'
  | 'page-2'
  | 'page-3'
  | 'page-4'
  | 'page-5'
  | 'page-6'
  | 'page-7'
  | 'page-8';

export interface Topic {
  id: TopicId;
  title: string;
  sectionLabel: string;
  partLabel: string;
  bookPage: string;
}

export interface AppState {
  currentTopicId: TopicId;
  completedTopics: TopicId[];
  revealAnswers: boolean;
  isPointerMode: boolean;
}
