import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ProgressPanel } from './components/ProgressPanel';
import { Sidebar } from './components/Sidebar';
import { StudyCard } from './components/StudyCard';
import { StudyControls } from './components/StudyControls';
import { ThumbnailStrip } from './components/ThumbnailStrip';
import vocabData from './data/vocab-data.json';
import { createProgressSummary, readProgress, updateCardProgress, writeProgress } from './lib/progress';
import { filterCards, getChapterSummaries, sortCards } from './lib/vocab';
import type { CardStatus, ProgressState, StatusFilter, VocabCard } from './types';

const cards = vocabData as VocabCard[];

export default function App() {
  const allCards = useMemo(() => sortCards(cards), []);
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [progress, setProgress] = useState<ProgressState>(() => readProgress());
  const [activeCardId, setActiveCardId] = useState<string | undefined>(allCards[0]?.id);

  const visibleCards = useMemo(
    () => filterCards(allCards, progress, { chapter: selectedChapter, status: statusFilter, search }),
    [allCards, progress, search, selectedChapter, statusFilter],
  );
  const chapters = useMemo(() => getChapterSummaries(allCards, progress), [allCards, progress]);
  const summary = useMemo(() => createProgressSummary(allCards.length, progress), [allCards.length, progress]);
  const currentIndex = Math.max(
    0,
    visibleCards.findIndex((card) => card.id === activeCardId),
  );
  const currentCard = visibleCards[currentIndex];
  const currentStatus = currentCard ? progress[currentCard.id]?.status ?? 'new' : 'new';

  useEffect(() => {
    if (!visibleCards.length) {
      setActiveCardId(undefined);
      return;
    }

    if (!activeCardId || !visibleCards.some((card) => card.id === activeCardId)) {
      setActiveCardId(visibleCards[0].id);
    }
  }, [activeCardId, visibleCards]);

  const persistProgress = (nextProgress: ProgressState) => {
    setProgress(nextProgress);
    writeProgress(nextProgress);
  };

  const selectOffset = (offset: number) => {
    if (!visibleCards.length) {
      return;
    }

    const nextIndex = (currentIndex + offset + visibleCards.length) % visibleCards.length;
    setActiveCardId(visibleCards[nextIndex].id);
  };

  const markStatus = (status: CardStatus) => {
    if (!currentCard) {
      return;
    }

    persistProgress(updateCardProgress(progress, currentCard.id, status));
  };

  const shuffleCard = () => {
    if (!visibleCards.length) {
      return;
    }

    const nextIndex = Math.floor(Math.random() * visibleCards.length);
    setActiveCardId(visibleCards[nextIndex].id);
  };

  const resetProgress = () => {
    persistProgress({});
  };

  if (!allCards.length) {
    return (
      <main className="app-shell empty-shell">
        <section className="empty-state">
          <p className="eyebrow">Word Smart Studio</p>
          <h1>Import your Word Smart PNG chapters to begin.</h1>
          <p>
            The app is ready for Drive chapters like A, B, C with ordered images
            named 1.png, 2.png, and 3.png.
          </p>
          <code>npm run download:drive -- --folder 1_c49m-pCbBlHZi8kkaWQ1H0_6XbwFTZ3 --out import/drive</code>
          <code>npm run import:vocab -- import/drive</code>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <Sidebar
        chapters={chapters}
        selectedChapter={selectedChapter}
        statusFilter={statusFilter}
        search={search}
        onChapterChange={setSelectedChapter}
        onStatusChange={setStatusFilter}
        onSearchChange={setSearch}
      />

      <section className="study-workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{selectedChapter === 'all' ? 'All chapters' : `Chapter ${selectedChapter}`}</p>
            <h2>{currentCard ? `${currentCard.chapter} ${currentCard.order}` : 'No match'}</h2>
          </div>
          <div className="topbar-actions">
            <button type="button" onClick={resetProgress} title="Reset progress">
              <RotateCcw size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="study-grid">
          <div className="study-main">
            <StudyCard card={currentCard} status={currentStatus} />
            <StudyControls
              disabled={!currentCard}
              currentStatus={currentStatus}
              positionLabel={visibleCards.length ? `${currentIndex + 1} / ${visibleCards.length}` : '0 / 0'}
              onPrevious={() => selectOffset(-1)}
              onNext={() => selectOffset(1)}
              onShuffle={shuffleCard}
              onStatus={markStatus}
            />
          </div>

          <ProgressPanel summary={summary} visibleCount={visibleCards.length} />
        </div>

        <ThumbnailStrip cards={visibleCards} activeId={currentCard?.id} progress={progress} onSelect={setActiveCardId} />
      </section>
    </main>
  );
}
