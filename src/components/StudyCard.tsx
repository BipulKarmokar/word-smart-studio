import { ImageOff, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CardStatus, ProgressState, VocabCard } from '../types';

type StudyCardProps = {
  card?: VocabCard;
  cards: VocabCard[];
  activeId?: string;
  progress: ProgressState;
  status: CardStatus;
  onCardSelect: (cardId: string) => void;
  onResetProgress: () => void;
};

export function StudyCard({ card, cards, activeId, progress, status, onCardSelect, onResetProgress }: StudyCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    setIsRevealed(false);
  }, [card?.id]);

  if (!card) {
    return (
      <section className="study-card empty-card">
        <ImageOff size={36} aria-hidden="true" />
        <h2>No cards match this view.</h2>
      </section>
    );
  }

  const hasFailed = failedImage === card.id;
  const frontWordSize = `${Math.min(5.6, Math.max(2.1, 42 / card.title.length))}rem`;

  return (
    <section className="study-card">
      <div className="card-meta">
        <label className="card-picker">
          <span>Card</span>
          <select value={activeId ?? ''} onChange={(event) => onCardSelect(event.target.value)}>
            {cards.map((cardOption) => {
              const optionStatus = progress[cardOption.id]?.status ?? 'new';
              return (
                <option key={cardOption.id} value={cardOption.id}>
                  {cardOption.title} - {optionStatus}
                </option>
              );
            })}
          </select>
        </label>
        <span className={`status-badge ${status}`}>{status}</span>
        <button className="card-reset" type="button" onClick={onResetProgress} title="Reset progress">
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="image-stage">
        {hasFailed ? (
          <div className="image-fallback">
            <ImageOff size={40} aria-hidden="true" />
            <p>{card.id}</p>
          </div>
        ) : (
          <div className={isRevealed ? 'flashcard-flip revealed' : 'flashcard-flip'}>
            <div className="flashcard-inner">
              <button
                className="flashcard-face word-cover"
                type="button"
                onClick={() => setIsRevealed(true)}
                aria-label={`Reveal answer for ${card.title}`}
              >
                <span style={{ fontSize: frontWordSize }}>{card.title}</span>
              </button>
              <div className="flashcard-face answer-cover" aria-hidden={!isRevealed}>
                <img src={card.image} alt={`Word Smart ${card.title}`} onError={() => setFailedImage(card.id)} />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
