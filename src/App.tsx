import vocabData from './data/vocab-data.json';
import type { VocabCard } from './types';

const cards = vocabData as VocabCard[];

export default function App() {
  return (
    <main className="app-shell">
      <section className="empty-state">
        <p className="eyebrow">Word Smart Studio</p>
        <h1>Import your Word Smart PNG chapters to begin.</h1>
        <p>
          The app is ready for Drive chapters like A, B, C with ordered images
          named 1.png, 2.png, and 3.png.
        </p>
        <code>npm run download:drive -- --folder 1_c49m-pCbBlHZi8kkaWQ1H0_6XbwFTZ3 --out import/drive</code>
        <code>npm run import:vocab -- import/drive</code>
        <p className="muted">{cards.length} cards currently loaded.</p>
      </section>
    </main>
  );
}
