import { access, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const PNG_MIME = 'image/png';

function decodeDrivePayload(html) {
  return html
    .replace(/\\x([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)))
    .replace(/\\\//g, '/')
    .replace(/\\"/g, '"');
}

function sanitizeSegment(value) {
  return value.replace(/[/:\\]/g, '-').trim();
}

export function parseDriveEntries(html) {
  const decoded = decodeDrivePayload(html);
  const entries = new Map();
  const entryPattern = /\["([A-Za-z0-9_-]{20,})",\["[A-Za-z0-9_-]+"\],"([^"]+)","([^"]+)"/g;
  let match;

  while ((match = entryPattern.exec(decoded))) {
    const [, id, name, mimeType] = match;
    if (mimeType === FOLDER_MIME || mimeType === PNG_MIME || name.toLowerCase().endsWith('.png')) {
      entries.set(id, {
        id,
        name,
        mimeType,
        isFolder: mimeType === FOLDER_MIME,
        isPng: mimeType === PNG_MIME || name.toLowerCase().endsWith('.png'),
      });
    }
  }

  return [...entries.values()];
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 WordSmartStudioImporter/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function downloadFile(fileId, targetPath) {
  try {
    await access(targetPath);
    return 'skipped';
  } catch {
    // File is not present yet.
  }

  const response = await fetch(`https://drive.google.com/uc?export=download&id=${fileId}`, {
    headers: {
      'user-agent': 'Mozilla/5.0 WordSmartStudioImporter/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download ${fileId}: ${response.status} ${response.statusText}`);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  await writeFile(targetPath, bytes);
  return 'downloaded';
}

async function mapLimit(items, limit, worker) {
  const results = [];
  let index = 0;

  async function runNext() {
    const currentIndex = index;
    index += 1;

    if (currentIndex >= items.length) {
      return;
    }

    results[currentIndex] = await worker(items[currentIndex], currentIndex);
    await runNext();
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, runNext));
  return results;
}

async function downloadFolder(folderId, outDir, visited = new Set(), options = {}) {
  if (visited.has(folderId)) {
    return { folders: 0, files: 0, skipped: 0 };
  }

  visited.add(folderId);

  const html = await fetchText(`https://drive.google.com/drive/folders/${folderId}`);
  const entries = parseDriveEntries(html);
  const childFolders = entries.filter((entry) => entry.isFolder);
  const pngs = entries.filter((entry) => entry.isPng);
  let folders = 0;
  let files = 0;
  let skipped = 0;

  await mkdir(outDir, { recursive: true });
  console.log(`Scanning ${outDir}: ${childFolders.length} folders, ${pngs.length} PNGs`);

  await mapLimit(pngs, options.concurrency ?? 8, async (entry, entryIndex) => {
    const result = await downloadFile(entry.id, join(outDir, sanitizeSegment(entry.name)));
    if (result === 'skipped') {
      skipped += 1;
    } else {
      files += 1;
    }

    if ((entryIndex + 1) % 25 === 0 || entryIndex + 1 === pngs.length) {
      console.log(`  ${outDir}: ${entryIndex + 1}/${pngs.length}`);
    }
  });

  for (const entry of childFolders) {
    folders += 1;
    const childResult = await downloadFolder(entry.id, join(outDir, sanitizeSegment(entry.name)), visited, options);
    folders += childResult.folders;
    files += childResult.files;
    skipped += childResult.skipped;
  }

  return { folders, files, skipped };
}

function parseArgs(argv) {
  const folderIndex = argv.indexOf('--folder');
  const outIndex = argv.indexOf('--out');
  const concurrencyIndex = argv.indexOf('--concurrency');

  return {
    folderId: folderIndex >= 0 ? argv[folderIndex + 1] : undefined,
    outDir: outIndex >= 0 ? argv[outIndex + 1] : 'import/drive',
    concurrency: concurrencyIndex >= 0 ? Number(argv[concurrencyIndex + 1]) : 8,
  };
}

export async function runDownload({ folderId, outDir, concurrency }) {
  if (!folderId) {
    throw new Error('Missing --folder <google-drive-folder-id>');
  }

  return downloadFolder(folderId, outDir, new Set(), { concurrency });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv);
  runDownload(args)
    .then((result) => {
      console.log(
        `Downloaded ${result.files} PNG files, skipped ${result.skipped} existing files from ${result.folders} folders into ${args.outDir}.`,
      );
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
