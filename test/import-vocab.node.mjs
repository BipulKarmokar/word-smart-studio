import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { runImport } from '../scripts/import-vocab.mjs';

test('imports chapter PNG folders and writes sorted card data', async () => {
  const root = await mkdtemp(join(tmpdir(), 'word-smart-import-'));
  const source = join(root, 'source');
  const project = join(root, 'project');

  await mkdir(join(source, 'A'), { recursive: true });
  await mkdir(join(source, 'B'), { recursive: true });
  await writeFile(join(source, 'A', '10.png'), 'a10');
  await writeFile(join(source, 'A', '2.png'), 'a2');
  await writeFile(join(source, 'A', '1.png'), 'a1');
  await writeFile(join(source, 'B', '1.png'), 'b1');
  await writeFile(join(source, 'B', 'notes.txt'), 'ignore me');

  const result = await runImport({ sourceDir: source, projectRoot: project });
  const data = JSON.parse(await readFile(join(project, 'src/data/vocab-data.json'), 'utf8'));

  assert.deepEqual(result.chapterCounts, { A: 3, B: 1 });
  assert.deepEqual(
    data.map((card) => card.id),
    ['A-1', 'A-2', 'A-10', 'B-1'],
  );
  assert.equal(data[0].image, '/vocab/A/1.png');
  assert.equal(await readFile(join(project, 'public/vocab/A/10.png'), 'utf8'), 'a10');
});
