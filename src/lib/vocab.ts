import type { CardStatus, ProgressState, StatusFilter, VocabCard } from '../types';

export type ChapterGroup = {
  chapter: string;
  cards: VocabCard[];
};

export type ChapterSummary = {
  chapter: string;
  total: number;
  known: number;
  learning: number;
  difficult: number;
  fresh: number;
};

type FilterOptions = {
  chapter: string;
  status: StatusFilter;
  search: string;
  isSorted?: boolean;
};

const statusForCard = (card: VocabCard, progress: ProgressState): CardStatus =>
  progress[card.id]?.status ?? 'new';

const normalize = (value: string) => value.trim().toLowerCase();
const normalizeSearch = (value: string) =>
  normalize(value)
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function sortCards(cards: VocabCard[]): VocabCard[] {
  return [...cards].sort((a, b) => {
    const chapterCompare = a.chapter.localeCompare(b.chapter, undefined, {
      numeric: true,
      sensitivity: 'base',
    });

    if (chapterCompare !== 0) {
      return chapterCompare;
    }

    return a.order - b.order;
  });
}

export function groupCardsByChapter(cards: VocabCard[], isSorted = false): ChapterGroup[] {
  const groups = new Map<string, VocabCard[]>();
  const orderedCards = isSorted ? cards : sortCards(cards);

  for (const card of orderedCards) {
    const group = groups.get(card.chapter);

    if (group) {
      group.push(card);
    } else {
      groups.set(card.chapter, [card]);
    }
  }

  return [...groups.entries()].map(([chapter, groupedCards]) => ({
    chapter,
    cards: groupedCards,
  }));
}

export function filterCards(cards: VocabCard[], progress: ProgressState, options: FilterOptions): VocabCard[] {
  const search = normalizeSearch(options.search);
  const orderedCards = options.isSorted ? cards : sortCards(cards);

  const filteredCards = orderedCards.filter((card) => {
    if (options.chapter !== 'all' && card.chapter !== options.chapter) {
      return false;
    }

    if (options.status !== 'all' && statusForCard(card, progress) !== options.status) {
      return false;
    }

    if (!search) {
      return true;
    }

    return true;
  });

  if (!search) {
    return filteredCards;
  }

  const exactTitleMatches = filteredCards.filter((card) => normalizeSearch(card.title) === search);
  if (exactTitleMatches.length) {
    return exactTitleMatches;
  }

  return filteredCards.filter((card) => {
    const searchable = normalizeSearch(`${card.chapter} ${card.order} ${card.title} ${card.id} ${card.filename}`);
    return searchable.includes(search);
  });
}

export function getChapterSummaries(cards: VocabCard[], progress: ProgressState, isSorted = false): ChapterSummary[] {
  return groupCardsByChapter(cards, isSorted).map((group) => {
    const counts = {
      known: 0,
      learning: 0,
      difficult: 0,
      fresh: 0,
    };

    for (const card of group.cards) {
      const status = statusForCard(card, progress);
      if (status === 'new') {
        counts.fresh += 1;
      } else {
        counts[status] += 1;
      }
    }

    return {
      chapter: group.chapter,
      total: group.cards.length,
      ...counts,
    };
  });
}
