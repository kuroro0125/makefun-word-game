// WORDLOCK entry builder: copy the game and screenshots to the output
// directory and write the make.fun dossier for them.
import { cpSync, chmodSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyContents(dir: string): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
}

function fixModes(dir: string): void {
  chmodSync(dir, 0o755);
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) fixModes(p);
    else chmodSync(p, 0o644);
  }
}

function main(): void {
  // Safety: never let the output dir be the repo itself — emptyContents
  // would delete the sources we are about to copy.
  if (join(out) === here) throw new Error('MAKEFUN_OUTPUT_DIR must not be the repository root');
  mkdirSync(out, { recursive: true });
  emptyContents(out);
  for (const part of ['game', 'screenshots']) {
    const from = join(here, part);
    if (existsSync(from)) cpSync(from, join(out, part), { recursive: true });
  }
  for (const part of ['game', 'screenshots']) {
    const dir = join(out, part);
    if (existsSync(dir)) fixModes(dir);
  }
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`wordlock: dossier written (${dossier.length} bytes) to ${join(out, 'dossier.json')}`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
