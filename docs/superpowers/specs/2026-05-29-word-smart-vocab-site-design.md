# Word Smart Vocab Site Design

## Goal

Build a static, local-first vocabulary learning website for the user's Word Smart PNG image library. The Google Drive source is organized as chapter folders named `A`, `B`, `C`, etc. Each chapter contains ordered images named `1.png`, `2.png`, `3.png`, and so on. The website should turn that folder structure into an intuitive flashcard and library experience.

## Source Data

- Primary source: Google Drive folder `Word Smart 1`.
- Folder model: one folder per chapter or letter, such as `A`, `B`, `C`.
- Card order: numeric PNG filenames inside each folder.
- Imported asset path: `public/vocab/<chapter>/<number>.png`.
- Generated index path: `src/data/vocab-data.json`.

The app should study from local assets after import. It should not require live Drive access each time the user opens the site.

## Product Experience

The first screen is the study app, not a marketing page. The chosen layout is Deck + Library:

- Left sidebar shows chapter decks, counts, and quick filters.
- Main study area shows one large PNG flashcard.
- Controls allow previous, next, shuffle, and marking the current card.
- Progress controls support `new`, `learning`, `known`, and `difficult`.
- A compact progress panel shows cards studied today, known count, difficult count, and current chapter progress.
- A thumbnail strip or chapter grid lets the user jump to nearby cards without leaving the study flow.

## Core Features

- Chapter navigation from imported `A` to `Z` style folders.
- Numeric sorting so `2.png` appears before `10.png`.
- Flashcard deck navigation by chapter and filter.
- Local progress tracking in browser local storage.
- Status filters for all, new, learning, known, and difficult cards.
- Search by chapter and image number, such as `A 12`.
- Responsive layout for desktop and mobile.

## Import Flow

The implementation should attempt direct import from the shared Drive folder when feasible. Because Drive bulk access can be unreliable without an API key or authenticated download flow, the durable path is:

1. Download the Drive folder or chapter folders locally.
2. Place the downloaded source under an import folder.
3. Run an import script.
4. The script copies PNGs into `public/vocab/<chapter>/`.
5. The script generates `src/data/vocab-data.json`.

The importer should validate chapter folders, skip non-PNG files, sort numeric filenames correctly, and report how many cards were imported per chapter.

## Data Model

Each generated card should include:

```json
{
  "id": "A-1",
  "chapter": "A",
  "order": 1,
  "filename": "1.png",
  "image": "/vocab/A/1.png"
}
```

Progress is stored separately in local storage:

```json
{
  "A-1": {
    "status": "learning",
    "lastStudiedAt": "2026-05-29T00:00:00.000Z",
    "studyCount": 3
  }
}
```

## Architecture

- React with Vite for the static frontend.
- TypeScript for data model clarity.
- CSS modules or plain CSS following a restrained study-tool design.
- Local storage hook for progress persistence.
- Import script using Node.js filesystem APIs.
- Generated JSON imported by the app at build time.

Key modules:

- `src/App.tsx`: layout shell and state coordination.
- `src/data/vocab-data.json`: generated card index.
- `src/lib/progress.ts`: local storage read/write helpers.
- `src/lib/vocab.ts`: grouping, sorting, filtering, and deck helpers.
- `src/components/`: sidebar, study card, controls, progress panel, and thumbnail strip.
- `scripts/import-vocab.mjs`: imports Drive-downloaded PNG folders into app assets and JSON.

## Error Handling

- If no cards exist, show an empty state with clear import instructions.
- If an image fails to load, show the card id and keep navigation usable.
- If local storage is unavailable, keep the app usable for the session and show a subtle warning.
- If the importer sees invalid filenames, skip them and print a warning.

## Testing And Verification

- Unit tests for numeric sorting, grouping, filtering, and progress helpers.
- Importer dry-run or fixture test using small sample folders.
- Browser verification for desktop and mobile layout.
- Manual checks for next/previous navigation, status changes, filters, search, and persistence after refresh.

## Out Of Scope For Version 1

- User accounts.
- Multi-device sync.
- Server database.
- Online editing of the Drive folder.
- OCR or automatic extraction of word text from the images.
- Audio pronunciation and quizzes.
