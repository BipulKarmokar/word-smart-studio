import type { StatusFilter } from '../types';

const STORAGE_KEY = 'word-smart-studio-view-v1';

export type StudyViewState = {
  selectedChapter: string;
  statusFilter: StatusFilter;
  activeCardId?: string;
};

const DEFAULT_VIEW_STATE: StudyViewState = {
  selectedChapter: 'all',
  statusFilter: 'all',
};

const isStatusFilter = (value: unknown): value is StatusFilter =>
  value === 'all' || value === 'new' || value === 'learning' || value === 'known' || value === 'difficult';

export function readStudyViewState(storage: Storage = localStorage): StudyViewState {
  const raw = storage.getItem(STORAGE_KEY);

  if (!raw) {
    return DEFAULT_VIEW_STATE;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StudyViewState>;

    return {
      selectedChapter: typeof parsed.selectedChapter === 'string' ? parsed.selectedChapter : DEFAULT_VIEW_STATE.selectedChapter,
      statusFilter: isStatusFilter(parsed.statusFilter) ? parsed.statusFilter : DEFAULT_VIEW_STATE.statusFilter,
      activeCardId: typeof parsed.activeCardId === 'string' ? parsed.activeCardId : undefined,
    };
  } catch {
    return DEFAULT_VIEW_STATE;
  }
}

export function writeStudyViewState(viewState: StudyViewState, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(viewState));
}
