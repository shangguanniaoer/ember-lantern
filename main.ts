// Ember & the Last Lantern — entry builder (Node 22, stdlib only).
// Copies game/ and screenshots/ into the output directory, then writes
// dossier.json with buildDossier from the official kit (vendor/makefun-game.ts).
// Written from scratch for this entry.
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  for (const name of ['game', 'screenshots']) {
    const src = join(ROOT, name);
    if (!existsSync(src)) {
      console.error(`main.ts: missing ${name}/ next to main.ts`);
      process.exit(1);
    }
    const dst = join(OUT, name);
    mkdirSync(OUT, { recursive: true });
    cpSync(src, dst, { recursive: true, force: true });
  }
  try {
    const bytes = buildDossier(OUT, CAPS);
    writeFileSync(join(OUT, 'dossier.json'), bytes);
    console.log(`main.ts: wrote ${join(OUT, 'dossier.json')} (${bytes.length} bytes)`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
}

main();
