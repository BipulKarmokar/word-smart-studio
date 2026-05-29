import { beforeEach, describe, expect, it } from 'vitest';
import { readStudyViewState, writeStudyViewState } from '../src/lib/studyViewState';

describe('study view state helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores and reads the selected filters and active card', () => {
    const viewState = {
      selectedChapter: 'A',
      statusFilter: 'learning' as const,
      activeCardId: 'A-22',
    };

    writeStudyViewState(viewState);

    expect(readStudyViewState()).toEqual(viewState);
  });

  it('falls back to the default view for missing or corrupted data', () => {
    expect(readStudyViewState()).toEqual({ selectedChapter: 'all', statusFilter: 'all' });

    localStorage.setItem('word-smart-studio-view-v1', '{bad json');

    expect(readStudyViewState()).toEqual({ selectedChapter: 'all', statusFilter: 'all' });
  });

  it('ignores invalid status values while preserving valid chapter text', () => {
    localStorage.setItem(
      'word-smart-studio-view-v1',
      JSON.stringify({ selectedChapter: 'B', statusFilter: 'finished', activeCardId: 12 }),
    );

    expect(readStudyViewState()).toEqual({ selectedChapter: 'B', statusFilter: 'all' });
  });
});
