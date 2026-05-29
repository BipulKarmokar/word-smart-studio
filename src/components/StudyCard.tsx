import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import type { CardStatus, VocabCard } from '../types';

type StudyCardProps = {
  card?: VocabCard;
  status: CardStatus;
};

export function StudyCard({ card, status }: StudyCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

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
        <span>{card.chapter}</span>
        <strong>{card.order}</strong>
        <span className={`status-badge ${status}`}>{status}</span>
      </div>
      <div className="image-stage">
        {hasFailed ? (
          <div className="image-fallback">
            <ImageOff size={40} aria-hidden="true" />
            <p>{card.id}</p>
          </div>
        ) : (
          <img src={card.image} alt={`Word Smart ${card.chapter} ${card.order}`} onError={() => setFailedImage(card.id)} />
        )}
      </div>
    </section>
  );
}
