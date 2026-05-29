import type { ProgressSummary } from '../lib/progress';

type ProgressPanelProps = {
  summary: ProgressSummary;
  visibleCount: number;
};

export function ProgressPanel({ summary, visibleCount }: ProgressPanelProps) {
  return (
    <aside className="progress-panel">
      <div>
        <p className="eyebrow">Today</p>
        <strong className="hero-number">{summary.studiedToday}</strong>
      </div>
      <div className="progress-bar" aria-label="Known progress">
        <span style={{ width: `${summary.knownPercent}%` }} />
      </div>
      <div className="metric-grid">
        <div>
          <span>Known</span>
          <strong>{summary.known}</strong>
        </div>
        <div>
          <span>Learning</span>
          <strong>{summary.learning}</strong>
        </div>
        <div>
          <span>Difficult</span>
          <strong>{summary.difficult}</strong>
        </div>
        <div>
          <span>Visible</span>
          <strong>{visibleCount}</strong>
        </div>
      </div>
    </aside>
  );
}
