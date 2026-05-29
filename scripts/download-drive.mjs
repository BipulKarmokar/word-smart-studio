import { mkdir, writeFile } from 'node:fs/promises';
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
}

async function downloadFolder(folderId, outDir, visited = new Set()) {
  if (visited.has(folderId)) {
    return { folders: 0, files: 0 };
  }

  visited.add(folderId);

  const html = await fetchText(`https://drive.google.com/drive/folders/${folderId}`);
  const entries = parseDriveEntries(html);
  let folders = 0;
  let files = 0;

  await mkdir(outDir, { recursive: true });

  for (const entry of entries) {
    if (entry.isFolder) {
      folders += 1;
      const childResult = await downloadFolder(entry.id, join(outDir, sanitizeSegment(entry.name)), visited);
      folders += childResult.folders;
      files += childResult.files;
    } else if (entry.isPng) {
      files += 1;
      await downloadFile(entry.id, join(outDir, sanitizeSegment(entry.name)));
    }
  }

  return { folders, files };
}

function parseArgs(argv) {
  const folderIndex = argv.indexOf('--folder');
  const outIndex = argv.indexOf('--out');

  return {
    folderId: folderIndex >= 0 ? argv[folderIndex + 1] : undefined,
    outDir: outIndex >= 0 ? argv[outIndex + 1] : 'import/drive',
  };
}

export async function runDownload({ folderId, outDir }) {
  if (!folderId) {
    throw new Error('Missing --folder <google-drive-folder-id>');
  }

  return downloadFolder(folderId, outDir);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv);
  runDownload(args)
    .then((result) => {
      console.log(`Downloaded ${result.files} PNG files from ${result.folders} folders into ${args.outDir}.`);
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
