# Word Smart Vocab Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first Word Smart vocabulary website that imports the Drive chapter folders and lets the user study PNG cards through a Deck + Library UI.

**Architecture:** Use a Vite React TypeScript app for the frontend, local JSON for the generated vocabulary index, and browser local storage for progress. Node scripts handle Drive/local-folder import so the app studies from local assets in `public/vocab` instead of reading Drive live.

**Tech Stack:** Vite, React, TypeScript, Vitest, plain CSS, Node.js scripts.

---

## File Structure

- `package.json`: scripts and dependencies.
- `index.html`: app shell.
- `src/main.tsx`: React entrypoint.
- `src/App.tsx`: top-level study state and layout coordination.
- `src/styles.css`: responsive visual design.
- `src/types.ts`: shared card and progress types.
- `src/data/vocab-data.json`: generated card index, initialized empty.
- `src/lib/vocab.ts`: chapter grouping, numeric sorting, filtering, search helpers.
- `src/lib/progress.ts`: local storage progress helpers.
- `src/components/Sidebar.tsx`: chapter and status navigation.
- `src/components/StudyCard.tsx`: current PNG viewer.
- `src/components/StudyControls.tsx`: next/previous/shuffle/status controls.
- `src/components/ProgressPanel.tsx`: learning metrics.
- `src/components/ThumbnailStrip.tsx`: nearby card jumping.
- `scripts/import-vocab.mjs`: copy PNG folders into `public/vocab` and generate JSON.
- `scripts/download-drive.mjs`: best-effort downloader for the shared Drive folder.
- `test/vocab.test.ts`: sorting/filtering tests.
- `test/progress.test.ts`: progress tests.
- `test/import-vocab.test.mjs`: importer fixture test.

## Tasks

### Task 1: Scaffold App And Test Harness

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/types.ts`
- Create: `src/data/vocab-data.json`

- [ ] Create the Vite React TypeScript app skeleton with empty vocabulary data.
- [ ] Install dependencies with `npm install`.
- [ ] Run `npm run build`; expected result is a successful Vite production build.
- [ ] Commit with `git commit -m "feat: scaffold vocab study app"`.

### Task 2: Add Vocab And Progress Helpers With Tests

**Files:**
- Create: `src/lib/vocab.ts`
- Create: `src/lib/progress.ts`
- Create: `test/vocab.test.ts`
- Create: `test/progress.test.ts`

- [ ] Write tests for numeric filename sorting, grouping by chapter, status filtering, search, progress updates, and progress summaries.
- [ ] Run `npm test -- --run`; expected result is failing tests because helpers do not exist.
- [ ] Implement helpers with stable exported functions.
- [ ] Run `npm test -- --run`; expected result is passing tests.
- [ ] Commit with `git commit -m "feat: add vocab and progress helpers"`.

### Task 3: Add Importer And Downloader

**Files:**
- Create: `scripts/import-vocab.mjs`
- Create: `scripts/download-drive.mjs`
- Create: `test/import-vocab.test.mjs`
- Modify: `package.json`

- [ ] Write importer fixture test that creates temporary chapter folders with `1.png`, `2.png`, and `10.png`.
- [ ] Run the importer test; expected result is failing before the importer exists.
- [ ] Implement importer to copy PNGs into `public/vocab/<chapter>` and write `src/data/vocab-data.json`.
- [ ] Implement Drive downloader to parse public Drive folder pages and download chapter PNGs when possible.
- [ ] Run importer tests and app tests.
- [ ] Commit with `git commit -m "feat: add vocab import pipeline"`.

### Task 4: Build Deck + Library UI

**Files:**
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/StudyCard.tsx`
- Create: `src/components/StudyControls.tsx`
- Create: `src/components/ProgressPanel.tsx`
- Create: `src/components/ThumbnailStrip.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] Build the responsive Deck + Library layout.
- [ ] Wire chapters, filters, search, card navigation, shuffle, and status updates.
- [ ] Show empty state import instructions when no cards exist.
- [ ] Run `npm run build`; expected result is successful.
- [ ] Commit with `git commit -m "feat: build deck library study ui"`.

### Task 5: Import Drive Data And Verify

**Files:**
- Modify: `public/vocab/**`
- Modify: `src/data/vocab-data.json`

- [ ] Run `npm run download:drive -- --folder 1_c49m-pCbBlHZi8kkaWQ1H0_6XbwFTZ3 --out import/drive`.
- [ ] If direct download fails, keep the importer ready and report exactly what blocked Drive download.
- [ ] Run `npm run import:vocab -- import/drive`.
- [ ] Run `npm test -- --run`.
- [ ] Run `npm run build`.
- [ ] Start the dev server with `npm run dev -- --host 127.0.0.1`.
- [ ] Open the site in the browser and verify desktop and mobile layouts, image loading, navigation, filters, search, and progress persistence.
- [ ] Commit with `git commit -m "feat: import Word Smart vocab images"`.
