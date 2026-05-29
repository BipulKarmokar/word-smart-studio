export type CardStatus = 'new' | 'learning' | 'known' | 'difficult';

export type VocabCard = {
  id: string;
  chapter: string;
  order: number;
  title: string;
  filename: string;
  image: string;
};

export type ProgressEntry = {
  status: CardStatus;
  lastStudiedAt: string;
  studyCount: number;
};

export type ProgressState = Record<string, ProgressEntry>;

export type StatusFilter = 'all' | CardStatus;
