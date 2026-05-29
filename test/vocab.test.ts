import { describe, expect, it } from 'vitest';
import type { ProgressState, VocabCard } from '../src/types';
import {
  filterCards,
  getChapterSummaries,
  groupCardsByChapter,
  sortCards,
} from '../src/lib/vocab';

const cards: VocabCard[] = [
  { id: 'B-10', chapter: 'B', order: 10, title: 'Benevolent', filename: '10.png', image: '/vocab/B/10.png' },
  { id: 'A-2', chapter: 'A', order: 2, title: 'Abate', filename: '2.png', image: '/vocab/A/2.png' },
  { id: 'A-1', chapter: 'A', order: 1, title: 'Aberration', filename: '1.png', image: '/vocab/A/1.png' },
  { id: 'B-1', chapter: 'B', order: 1, title: 'Banal', filename: '1.png', image: '/vocab/B/1.png' },
];

describe('vocab helpers', () => {
  it('sorts cards by chapter and numeric filename order', () => {
    expect(sortCards(cards).map((card) => card.id)).toEqual(['A-1', 'A-2', 'B-1', 'B-10']);
  });

  it('groups sorted cards by chapter', () => {
    const grouped = groupCardsByChapter(cards);

    expect(grouped.map((group) => group.chapter)).toEqual(['A', 'B']);
    expect(grouped[0].cards.map((card) => card.id)).toEqual(['A-1', 'A-2']);
    expect(grouped[1].cards.map((card) => card.id)).toEqual(['B-1', 'B-10']);
  });

  it('filters by chapter, status, and search text', () => {
    const progress: ProgressState = {
      'A-1': { status: 'known', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 1 },
      'A-2': { status: 'difficult', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 2 },
      'B-1': { status: 'learning', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 3 },
    };

    expect(filterCards(cards, progress, { chapter: 'A', status: 'all', search: '' }).map((card) => card.id)).toEqual([
      'A-1',
      'A-2',
    ]);
    expect(filterCards(cards, progress, { chapter: 'all', status: 'new', search: '' }).map((card) => card.id)).toEqual([
      'B-10',
    ]);
    expect(filterCards(cards, progress, { chapter: 'all', status: 'difficult', search: '' }).map((card) => card.id)).toEqual([
      'A-2',
    ]);
    expect(filterCards(cards, progress, { chapter: 'all', status: 'all', search: 'b 10' }).map((card) => card.id)).toEqual([
      'B-10',
    ]);
    expect(filterCards(cards, progress, { chapter: 'all', status: 'all', search: 'abate' }).map((card) => card.id)).toEqual([
      'A-2',
    ]);
  });

  it('prefers exact word title matches over loose text matches', () => {
    const similarCards: VocabCard[] = [
      { id: 'A-2', chapter: 'A', order: 2, title: 'Abate', filename: '2.png', image: '/vocab/A/2.png' },
      { id: 'A-3', chapter: 'A', order: 3, title: 'Abatement', filename: '3.png', image: '/vocab/A/3.png' },
    ];

    expect(filterCards(similarCards, {}, { chapter: 'all', status: 'all', search: 'abate' }).map((card) => card.id)).toEqual([
      'A-2',
    ]);
    expect(filterCards(similarCards, {}, { chapter: 'all', status: 'all', search: 'abat' }).map((card) => card.id)).toEqual([
      'A-2',
      'A-3',
    ]);
  });

  it('summarizes chapter counts from progress', () => {
    const progress: ProgressState = {
      'A-1': { status: 'known', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 1 },
      'A-2': { status: 'difficult', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 2 },
      'B-1': { status: 'learning', lastStudiedAt: '2026-05-29T00:00:00.000Z', studyCount: 3 },
    };

    expect(getChapterSummaries(cards, progress)).toEqual([
      { chapter: 'A', total: 2, known: 1, learning: 0, difficult: 1, fresh: 0 },
      { chapter: 'B', total: 2, known: 0, learning: 1, difficult: 0, fresh: 1 },
    ]);
  });
});
