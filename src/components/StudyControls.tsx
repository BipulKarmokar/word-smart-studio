import { Check, ChevronLeft, ChevronRight, Flame, GraduationCap, Shuffle } from 'lucide-react';
import type { CardStatus } from '../types';

type StudyControlsProps = {
  disabled: boolean;
  currentStatus: CardStatus;
  positionLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onStatus: (status: CardStatus) => void;
};

const statuses: Array<{ status: CardStatus; label: string; icon: typeof GraduationCap }> = [
  { status: 'learning', label: 'Learning', icon: GraduationCap },
  { status: 'known', label: 'Known', icon: Check },
  { status: 'difficult', label: 'Difficult', icon: Flame },
];

export function StudyControls({
  disabled,
  currentStatus,
  positionLabel,
  onPrevious,
  onNext,
  onShuffle,
  onStatus,
}: StudyControlsProps) {
  return (
    <div className="study-controls">
      <div className="nav-controls">
        <button type="button" onClick={onPrevious} disabled={disabled} title="Previous">
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span>{positionLabel}</span>
        <button type="button" onClick={onNext} disabled={disabled} title="Next">
          <ChevronRight size={20} aria-hidden="true" />
        </button>
        <button type="button" onClick={onShuffle} disabled={disabled} title="Shuffle">
          <Shuffle size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="status-controls">
        {statuses.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.status}
              type="button"
              className={currentStatus === item.status ? `status-button ${item.status} active` : `status-button ${item.status}`}
              disabled={disabled}
              onClick={() => onStatus(item.status)}
              title={item.label}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
