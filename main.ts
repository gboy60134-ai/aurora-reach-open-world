// Aurora Reach — Lantern Courier of the Sky Vale (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files a desktop browser
// loads offline (game/index.html plus its ES modules, no library, no network request).
// Running this program copies game/ and screenshots/ to the output directory and writes
// dossier.json there with the vendored make.fun library — the summary the judge reads.
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most 4 screenshots of 256 KiB, a bounded game/ tree, and the
// dossier text capped at 160 KiB so the judge's outline stays readable.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function reportContents(): void {
  const shots = readdirSync(join(out, 'screenshots')).sort();
  for (const name of shots) {
    const bytes = statSync(join(out, 'screenshots', name)).size;
    console.log(`screenshot ${name}: ${bytes} bytes`);
  }
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`dossier.json: ${dossierBytes} bytes`);
}

copyEntry();
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('Aurora Reach dossier written.');
  reportContents();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
