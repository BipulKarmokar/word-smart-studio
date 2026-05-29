import type { ProgressState, VocabCard } from '../types';

type ThumbnailStripProps = {
  cards: VocabCard[];
  activeId?: string;
  progress: ProgressState;
  onSelect: (cardId: string) => void;
};

export function ThumbnailStrip({ cards, activeId, progress, onSelect }: ThumbnailStripProps) {
  const visibleCards = cards.slice(0, 120);

  return (
    <div className="thumbnail-strip" aria-label="Cards">
      {visibleCards.map((card) => {
        const status = progress[card.id]?.status ?? 'new';
        return (
          <button
            key={card.id}
            type="button"
            className={activeId === card.id ? `thumb ${status} active` : `thumb ${status}`}
            onClick={() => onSelect(card.id)}
            title={`${card.chapter} ${card.order}`}
          >
            <span>{card.chapter}</span>
            <strong>{card.order}</strong>
          </button>
        );
      })}
    </div>
  );
}
