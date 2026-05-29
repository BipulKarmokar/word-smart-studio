import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CardStatus, StatusFilter } from '../types';
import type { ChapterSummary } from '../lib/vocab';

type SidebarProps = {
  chapters: ChapterSummary[];
  wordTitles: string[];
  selectedChapter: string;
  statusFilter: StatusFilter;
  search: string;
  onChapterChange: (chapter: string) => void;
  onStatusChange: (status: StatusFilter) => void;
  onSearchChange: (search: string) => void;
};

const filters: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'known', label: 'Known' },
  { value: 'difficult', label: 'Difficult' },
];

type StatusCounts = Pick<ChapterSummary, 'known' | 'learning' | 'difficult' | 'fresh'>;

const countForStatus = (summary: StatusCounts, status: CardStatus) => {
  if (status === 'new') {
    return summary.fresh;
  }

  return summary[status];
};

const normalizeSearch = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ');

export function Sidebar({
  chapters,
  wordTitles,
  selectedChapter,
  statusFilter,
  search,
  onChapterChange,
  onStatusChange,
  onSearchChange,
}: SidebarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const totals = chapters.reduce(
    (acc, chapter) => ({
      total: acc.total + chapter.total,
      known: acc.known + chapter.known,
      learning: acc.learning + chapter.learning,
      difficult: acc.difficult + chapter.difficult,
      fresh: acc.fresh + chapter.fresh,
    }),
    { total: 0, known: 0, learning: 0, difficult: 0, fresh: 0 },
  );
  const searchSuggestions = useMemo(() => {
    const normalizedSearch = normalizeSearch(search);

    if (!normalizedSearch) {
      return [];
    }

    return wordTitles
      .filter((title) => {
        const normalizedTitle = normalizeSearch(title);
        return normalizedTitle !== normalizedSearch && normalizedTitle.includes(normalizedSearch);
      })
      .slice(0, 5);
  }, [search, wordTitles]);

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <p className="eyebrow">Word Smart</p>
        <h1>Studio</h1>
      </div>

      <div className="search-panel">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            value={search}
            onBlur={() => setIsSearchFocused(false)}
            onChange={(event) => onSearchChange(event.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            placeholder="Search exact word"
            aria-label="Search cards"
            aria-autocomplete="list"
            aria-expanded={isSearchFocused && searchSuggestions.length > 0}
          />
        </label>
        {isSearchFocused && searchSuggestions.length > 0 ? (
          <div className="search-suggestions" role="listbox">
            {searchSuggestions.map((title) => (
              <button
                key={title}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  onSearchChange(title);
                  setIsSearchFocused(false);
                }}
              >
                {title}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="select-grid">
        <label className="select-field">
          <span>Status</span>
          <select value={statusFilter} onChange={(event) => onStatusChange(event.target.value as StatusFilter)}>
            {filters.map((filter) => {
              const count = filter.value === 'all' ? totals.total : countForStatus(totals, filter.value);
              return (
                <option key={filter.value} value={filter.value}>
                  {filter.label} ({count})
                </option>
              );
            })}
          </select>
        </label>

        <label className="select-field">
          <span>Chapter</span>
          <select value={selectedChapter} onChange={(event) => onChapterChange(event.target.value)}>
            <option value="all">All chapters ({totals.total})</option>
            {chapters.map((chapter) => (
              <option key={chapter.chapter} value={chapter.chapter}>
                {chapter.chapter} ({chapter.total})
              </option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  );
}
