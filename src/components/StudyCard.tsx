import { ImageOff, RotateCcw } from 'lucide-react';
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const [frontWordSize, setFrontWordSize] = useState(72);
  const wordCoverRef = useRef<HTMLButtonElement>(null);
  const wordTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setIsRevealed(false);
  }, [card?.id]);

  useLayoutEffect(() => {
    const cover = wordCoverRef.current;
    const word = wordTextRef.current;

    if (!cover || !word || !card) {
      return;
    }

    const fitWord = () => {
      const availableWidth = cover.clientWidth * (window.innerWidth <= 640 ? 0.78 : 0.88);
      let low = 18;
      let high = Math.min(78, availableWidth / Math.max(card.title.length * 0.38, 1));

      while (high - low > 0.5) {
        const mid = (low + high) / 2;
        word.style.fontSize = `${mid}px`;

        if (word.scrollWidth <= availableWidth) {
          low = mid;
        } else {
          high = mid;
        }
      }

      setFrontWordSize(Math.floor(low));
    };

    fitWord();

    const resizeObserver = new ResizeObserver(fitWord);
    resizeObserver.observe(cover);
    window.addEventListener('resize', fitWord);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', fitWord);
    };
  }, [card]);

  if (!card) {
    return (
      <section className="study-card empty-card">
        <ImageOff size={36} aria-hidden="true" />
        <h2>No cards match this view.</h2>
      </section>
    );
  }

  const hasFailed = failedImage === card.id;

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
                ref={wordCoverRef}
                className="flashcard-face word-cover"
                type="button"
                onClick={() => setIsRevealed(true)}
                aria-label={`Reveal answer for ${card.title}`}
              >
                <span ref={wordTextRef} style={{ '--front-word-size': `${frontWordSize}px` } as CSSProperties}>
                  {card.title}
                </span>
              </button>
              <div className="flashcard-face answer-cover" aria-hidden={!isRevealed}>
                <img
                  src={card.image}
                  alt={`Word Smart ${card.title}`}
                  width="966"
                  height="1200"
                  decoding="async"
                  loading="eager"
                  onError={() => setFailedImage(card.id)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
