// main.ts — hands the game in. It copies game/ and screenshots/ from this
// repository into the output directory and writes dossier.json there with
// buildDossier from the house library in vendor/makefun-game.ts.
//
// Run it with Node 22, no flags, no build, no install:
//   node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
//
// The output directory itself is never removed: only the entries this
// program owns inside it (game/, screenshots/, dossier.json) are cleared
// first, each inside try/catch so a read-only corner cannot stop the run.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// main.ts lives at the repository root, so its own directory IS the repo
// root: game/, screenshots/ and vendor/ all sit beside it.
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the bounty's gate hands buildDossier: 160 KiB of source text,
// at most 4 screenshots of at most 256 KiB each, and the game caps.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// clearOwned — remove only the entries this program writes inside the
// output directory. The directory itself is left alone, and a failure to
// clear one entry is reported, never fatal.
function clearOwned(outDir: string, names: string[]): void {
  for (const name of names) {
    try {
      const target = join(outDir, name);
      if (existsSync(target)) rmSync(target, { recursive: true, force: true });
    } catch (err) {
      console.error(`main.ts: could not clear ${name} in ${outDir}: ${String(err)}`);
    }
  }
}

function main(): void {
  const outDir = OUTPUT_DIR;
  mkdirSync(outDir, { recursive: true });
  clearOwned(outDir, ['game', 'screenshots', 'dossier.json']);

  cpSync(join(REPO_ROOT, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  try {
    writeFileSync(join(outDir, 'dossier.json'), dossier);
  } catch (err) {
    // The write is guarded so a failure is reported, not hidden: the
    // grader's dossier check compares this exact file byte for byte.
    console.error(`main.ts: could not write dossier.json: ${String(err)}`);
    throw err;
  }
  console.log(`main.ts: wrote ${outDir} (dossier.json ${dossier.length} bytes)`);
}

main();
