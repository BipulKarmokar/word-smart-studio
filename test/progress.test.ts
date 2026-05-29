import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProgressState } from '../src/types';
import {
  createProgressSummary,
  readProgress,
  updateCardProgress,
  writeProgress,
} from '../src/lib/progress';

describe('progress helpers', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-29T12:00:00.000Z'));
  });

  it('stores and reads progress from local storage', () => {
    const progress: ProgressState = {
      'A-1': { status: 'learning', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 2 },
    };

    writeProgress(progress);

    expect(readProgress()).toEqual(progress);
  });

  it('recovers from corrupted local storage data', () => {
    localStorage.setItem('word-smart-studio-progress-v1', '{bad json');

    expect(readProgress()).toEqual({});
  });

  it('updates card status and increments study count', () => {
    const progress: ProgressState = {
      'A-1': { status: 'learning', lastStudiedAt: '2026-05-28T00:00:00.000Z', studyCount: 2 },
    };

    expect(updateCardProgress(progress, 'A-1', 'known')).toEqual({
      'A-1': { status: 'known', lastStudiedAt: '2026-05-29T12:00:00.000Z', studyCount: 3 },
    });
  });

  it('summarizes daily and overall progress', () => {
    const progress: ProgressState = {
      'A-1': { status: 'known', lastStudiedAt: '2026-05-29T08:00:00.000Z', studyCount: 2 },
      'A-2': { status: 'difficult', lastStudiedAt: '2026-05-28T08:00:00.000Z', studyCount: 1 },
      'B-1': { status: 'learning', lastStudiedAt: '2026-05-29T10:00:00.000Z', studyCount: 4 },
    };

    expect(createProgressSummary(5, progress)).toEqual({
      total: 5,
      studied: 3,
      studiedToday: 2,
      known: 1,
      learning: 1,
      difficult: 1,
      fresh: 2,
      knownPercent: 20,
    });
  });
});
