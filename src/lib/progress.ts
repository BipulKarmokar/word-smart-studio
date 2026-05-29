import type { CardStatus, ProgressState } from '../types';

const STORAGE_KEY = 'word-smart-studio-progress-v1';

export type ProgressSummary = {
  total: number;
  studied: number;
  studiedToday: number;
  known: number;
  learning: number;
  difficult: number;
  fresh: number;
  knownPercent: number;
};

const isToday = (isoDate: string) => {
  const studiedAt = new Date(isoDate);
  const now = new Date();

  return (
    studiedAt.getFullYear() === now.getFullYear() &&
    studiedAt.getMonth() === now.getMonth() &&
    studiedAt.getDate() === now.getDate()
  );
};

export function readProgress(storage: Storage = localStorage): ProgressState {
  const raw = storage.getItem(STORAGE_KEY);

  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw) as ProgressState;
  } catch {
    return {};
  }
}

export function writeProgress(progress: ProgressState, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function updateCardProgress(
  progress: ProgressState,
  cardId: string,
  status: CardStatus,
  studiedAt = new Date(),
): ProgressState {
  const current = progress[cardId];

  return {
    ...progress,
    [cardId]: {
      status,
      lastStudiedAt: studiedAt.toISOString(),
      studyCount: (current?.studyCount ?? 0) + 1,
    },
  };
}

export function createProgressSummary(total: number, progress: ProgressState): ProgressSummary {
  const entries = Object.values(progress);
  const known = entries.filter((entry) => entry.status === 'known').length;
  const learning = entries.filter((entry) => entry.status === 'learning').length;
  const difficult = entries.filter((entry) => entry.status === 'difficult').length;
  const studiedToday = entries.filter((entry) => isToday(entry.lastStudiedAt)).length;
  const studied = entries.length;

  return {
    total,
    studied,
    studiedToday,
    known,
    learning,
    difficult,
    fresh: Math.max(total - studied, 0),
    knownPercent: total > 0 ? Math.round((known / total) * 100) : 0,
  };
}
