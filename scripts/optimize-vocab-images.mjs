import { execFile } from 'node:child_process';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const DEFAULT_MAX_DIMENSION = 1200;
const DEFAULT_QUALITY = 78;

function parseArgs(argv) {
  const options = {
    root: 'public/vocab',
    data: 'src/data/vocab-data.json',
    maxDimension: DEFAULT_MAX_DIMENSION,
    quality: DEFAULT_QUALITY,
    removeOriginals: false,
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--root') {
      options.root = argv[++index];
    } else if (arg === '--data') {
      options.data = argv[++index];
    } else if (arg === '--max') {
      options.maxDimension = Number(argv[++index]);
    } else if (arg === '--quality') {
      options.quality = Number(argv[++index]);
    } else if (arg === '--remove-originals') {
      options.removeOriginals = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!Number.isFinite(options.maxDimension) || options.maxDimension < 320) {
    throw new Error('--max must be a number >= 320');
  }

  if (!Number.isFinite(options.quality) || options.quality < 1 || options.quality > 100) {
    throw new Error('--quality must be a number from 1 to 100');
  }

  return options;
}

async function walkPngs(root) {
  const entries = await readdir(root, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(root, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await walkPngs(path)));
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.png') {
      files.push(path);
    }
  }

  return files;
}

async function convertPngToJpeg(inputPath, outputPath, { maxDimension, quality }) {
  await mkdir(dirname(outputPath), { recursive: true });
  const tmpPath = `${outputPath}.tmp`;

  await rm(tmpPath, { force: true });
  await execFileAsync('/usr/bin/sips', [
    '-s',
    'format',
    'jpeg',
    '-s',
    'formatOptions',
    String(quality),
    '-Z',
    String(maxDimension),
    inputPath,
    '--out',
    tmpPath,
  ]);
  await rename(tmpPath, outputPath);
}

function toPublicImagePath(root, filePath) {
  const relativePath = relative(root, filePath).split('/').join('/');
  return `/vocab/${relativePath}`;
}

async function updateCardData({ dataPath, root, convertedPaths }) {
  const raw = await readFile(dataPath, 'utf8');
  const cards = JSON.parse(raw);

  const updatedCards = cards.map((card) => {
    const optimizedPath = convertedPaths.get(card.image);

    if (!optimizedPath) {
      return card;
    }

    const filename = optimizedPath.split('/').at(-1);

    return {
      ...card,
      filename,
      image: optimizedPath,
    };
  });

  await writeFile(dataPath, `${JSON.stringify(updatedCards, null, 2)}\n`);

  return updatedCards.filter((card, index) => card.image !== cards[index].image).length;
}

export async function runOptimize({
  root,
  data,
  maxDimension = DEFAULT_MAX_DIMENSION,
  quality = DEFAULT_QUALITY,
  removeOriginals = false,
}) {
  const pngs = await walkPngs(root);
  const convertedPaths = new Map();
  let beforeBytes = 0;
  let afterBytes = 0;

  for (const pngPath of pngs) {
    const jpgPath = pngPath.replace(/\.png$/i, '.jpg');
    const before = await stat(pngPath);
    beforeBytes += before.size;

    await convertPngToJpeg(pngPath, jpgPath, { maxDimension, quality });

    const after = await stat(jpgPath);
    afterBytes += after.size;
    convertedPaths.set(toPublicImagePath(root, pngPath), toPublicImagePath(root, jpgPath));

    if (removeOriginals) {
      await rm(pngPath);
    }
  }

  const updatedCards = await updateCardData({ dataPath: data, root, convertedPaths });

  return {
    converted: pngs.length,
    updatedCards,
    beforeBytes,
    afterBytes,
    savedBytes: beforeBytes - afterBytes,
  };
}

function formatBytes(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

if (process.argv[1]?.endsWith('optimize-vocab-images.mjs')) {
  runOptimize(parseArgs(process.argv))
    .then((result) => {
      console.log(`Converted ${result.converted} PNG cards.`);
      console.log(`Updated ${result.updatedCards} card image paths.`);
      console.log(`Before: ${formatBytes(result.beforeBytes)}`);
      console.log(`After:  ${formatBytes(result.afterBytes)}`);
      console.log(`Saved:  ${formatBytes(result.savedBytes)}`);
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
