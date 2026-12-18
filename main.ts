import { buildDossier } from './vendor/makefun-game.ts';
import { cp, mkdir, readFile, readdir, stat, writeFile, chmod } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

async function listFiles(dir, base) {
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const out = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await listFiles(full, base));
    else out.push(relative(base, full));
  }
  return out;
}

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/* Census is counted from the real game data, never hard-coded: evaluate the
   catalogue scripts in a sandbox and read the generated arrays. */
async function countCensus() {
  const sandbox = {};
  createContext(sandbox);
  for (const name of ['cards.js', 'rivals.js']) {
    const code = await readFile(join(repoRoot, 'game', 'src', name), 'utf8');
    runInContext(code, sandbox);
  }
  const census = runInContext('efCensus()', sandbox);
  census.rivals = runInContext('EF_RIVALS.length', sandbox);
  return census;
}

async function copyTree(name) {
  const src = join(repoRoot, name);
  const dst = join(outputDir, name);
  await mkdir(dst, { recursive: true });
  const files = await listFiles(src, src);
  const manifest = [];
  for (const rel of files) {
    const target = join(dst, rel);
    await mkdir(join(target, '..'), { recursive: true });
    await cp(join(src, rel), target);
    await chmod(target, 0o644);
    const info = await stat(join(src, rel));
    manifest.push(name + '/' + rel + ':' + info.size);
  }
  return manifest;
}

await mkdir(outputDir, { recursive: true });
const census = await countCensus();
const gameManifest = await copyTree('game');
const shotManifest = await copyTree('screenshots');
const allEntries = gameManifest.concat(shotManifest);
const fingerprint = fnv1a(allEntries.join('\n'));
let totalBytes = 0;
for (const entry of allEntries) totalBytes += Number(entry.split(':').pop());
console.log(
  'Emberfall Duels census: ' + census.cards + ' cards, ' + census.rivals + ' rivals, ' +
  census.suits + ' suits, ' + census.kinds + ' kinds, ' + census.combos + ' combos, ' +
  census.arenas + ' arenas, draft mode, daily challenge, ' + census.achievements +
  ' achievements; files=' + allEntries.length + ' bytes=' + totalBytes + ' fingerprint=' + fingerprint
);

const dossier = await buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
await writeFile(join(outputDir, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log('dossier written to ' + join(outputDir, 'dossier.json'));
