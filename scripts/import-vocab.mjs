import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHAPTER_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 _.-]*$/;
const PNG_NAME_PATTERN = /^(\d+)(?:\s*[,._ -].*)?\.png$/i;

const sortNumericPngs = (a, b) => {
  const aOrder = Number(a.name.match(PNG_NAME_PATTERN)?.[1] ?? 0);
  const bOrder = Number(b.name.match(PNG_NAME_PATTERN)?.[1] ?? 0);
  return aOrder - bOrder || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
};

const slugForFile = (filename, order) => {
  const label = titleForFile(filename, order);
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'card';
};

const loadTitleOverrides = async (projectRoot) => {
  try {
    const raw = await readFile(join(projectRoot, 'src/data/vocab-title-overrides.json'), 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const titleForFile = (filename, order, chapterName, titleOverrides = {}) => {
  const override = titleOverrides[`${chapterName}/${order}`];
  if (override) {
    return override;
  }

  const withoutExtension = filename.replace(/\.png$/i, '');
  return withoutExtension.replace(new RegExp(`^\\s*${order}\\s*[,._-]?\\s*`), '').trim() || `${order}`;
};

export async function runImport({ sourceDir, projectRoot = process.cwd() }) {
  if (!sourceDir) {
    throw new Error('Missing sourceDir. Usage: npm run import:vocab -- <folder>');
  }

  const vocabRoot = join(projectRoot, 'public/vocab');
  const dataDir = join(projectRoot, 'src/data');
  const dataPath = join(dataDir, 'vocab-data.json');
  const cards = [];
  const chapterCounts = {};
  const warnings = [];
  const titleOverrides = await loadTitleOverrides(projectRoot);

  await rm(vocabRoot, { recursive: true, force: true });
  await mkdir(vocabRoot, { recursive: true });
  await mkdir(dataDir, { recursive: true });

  const entries = await readdir(sourceDir, { withFileTypes: true });
  const chapters = entries
    .filter((entry) => entry.isDirectory() && CHAPTER_NAME_PATTERN.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

  for (const chapter of chapters) {
    const chapterName = chapter.name.toUpperCase();
    const sourceChapterDir = join(sourceDir, chapter.name);
    const targetChapterDir = join(vocabRoot, chapterName);
    const files = await readdir(sourceChapterDir, { withFileTypes: true });
    const pngs = files.filter((file) => file.isFile() && PNG_NAME_PATTERN.test(file.name)).sort(sortNumericPngs);
    const orderCounts = new Map();

    await mkdir(targetChapterDir, { recursive: true });
    chapterCounts[chapterName] = pngs.length;

    for (const file of pngs) {
      const order = Number(file.name.match(PNG_NAME_PATTERN)[1]);
      orderCounts.set(order, (orderCounts.get(order) ?? 0) + 1);
    }

    for (const file of pngs) {
      const order = Number(file.name.match(PNG_NAME_PATTERN)[1]);
      const hasDuplicateOrder = (orderCounts.get(order) ?? 0) > 1;
      const suffix = hasDuplicateOrder ? `-${slugForFile(file.name, order)}` : '';
      const filename = `${order}${suffix}.png`;
      const id = `${chapterName}-${order}${suffix}`;

      await copyFile(join(sourceChapterDir, file.name), join(targetChapterDir, filename));

      cards.push({
        id,
        chapter: chapterName,
        order,
        title: titleForFile(file.name, order, chapterName, titleOverrides),
        filename,
        image: `/vocab/${chapterName}/${filename}`,
      });
    }

    const skipped = files.filter((file) => file.isFile() && !PNG_NAME_PATTERN.test(file.name));
    for (const file of skipped) {
      warnings.push(`Skipped ${chapter.name}/${file.name}: expected numeric PNG filename`);
    }
  }

  await writeFile(dataPath, `${JSON.stringify(cards, null, 2)}\n`);

  return {
    cards,
    chapterCounts,
    warnings,
  };
}

function parseArgs(argv) {
  const sourceDir = argv[2];
  return { sourceDir };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { sourceDir } = parseArgs(process.argv);
  runImport({ sourceDir })
    .then((result) => {
      const chapters = Object.entries(result.chapterCounts)
        .map(([chapter, count]) => `${chapter}: ${count}`)
        .join(', ');
      console.log(`Imported ${result.cards.length} cards from ${basename(sourceDir)}.`);
      console.log(`Chapters: ${chapters || 'none'}`);
      for (const warning of result.warnings) {
        console.warn(warning);
      }
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
