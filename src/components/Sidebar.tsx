import { BookOpen, Circle, Flame, GraduationCap, Search } from 'lucide-react';
import type { CardStatus, StatusFilter } from '../types';
import type { ChapterSummary } from '../lib/vocab';

type SidebarProps = {
  chapters: ChapterSummary[];
  selectedChapter: string;
  statusFilter: StatusFilter;
  search: string;
  onChapterChange: (chapter: string) => void;
  onStatusChange: (status: StatusFilter) => void;
  onSearchChange: (search: string) => void;
};

const filters: Array<{ value: StatusFilter; label: string; icon: typeof Circle }> = [
  { value: 'all', label: 'All', icon: BookOpen },
  { value: 'new', label: 'New', icon: Circle },
  { value: 'learning', label: 'Learning', icon: GraduationCap },
  { value: 'known', label: 'Known', icon: BookOpen },
  { value: 'difficult', label: 'Difficult', icon: Flame },
];

type StatusCounts = Pick<ChapterSummary, 'known' | 'learning' | 'difficult' | 'fresh'>;

const countForStatus = (summary: StatusCounts, status: CardStatus) => {
  if (status === 'new') {
    return summary.fresh;
  }

  return summary[status];
};

export function Sidebar({
  chapters,
  selectedChapter,
  statusFilter,
  search,
  onChapterChange,
  onStatusChange,
  onSearchChange,
}: SidebarProps) {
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

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <p className="eyebrow">Word Smart</p>
        <h1>Studio</h1>
      </div>

      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search A 12"
          aria-label="Search cards"
        />
      </label>

      <div className="mobile-select-grid">
        <label className="mobile-select-field">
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

        <label className="mobile-select-field">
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

      <div className="filter-grid" aria-label="Status filters">
        {filters.map((filter) => {
          const Icon = filter.icon;
          const count = filter.value === 'all' ? totals.total : countForStatus(totals, filter.value);

          return (
            <button
              key={filter.value}
              className={statusFilter === filter.value ? 'filter-pill active' : 'filter-pill'}
              type="button"
              onClick={() => onStatusChange(filter.value)}
              title={filter.label}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{filter.label}</span>
              <strong>{count}</strong>
            </button>
          );
        })}
      </div>

      <nav className="chapter-list" aria-label="Chapters">
        <button
          className={selectedChapter === 'all' ? 'chapter-button active' : 'chapter-button'}
          type="button"
          onClick={() => onChapterChange('all')}
        >
          <span>All chapters</span>
          <strong>{totals.total}</strong>
        </button>
        {chapters.map((chapter) => (
          <button
            key={chapter.chapter}
            className={selectedChapter === chapter.chapter ? 'chapter-button active' : 'chapter-button'}
            type="button"
            onClick={() => onChapterChange(chapter.chapter)}
          >
            <span>{chapter.chapter}</span>
            <strong>{chapter.total}</strong>
          </button>
        ))}
      </nav>
    </aside>
  );
}
