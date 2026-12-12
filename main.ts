import { cpSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'; // the grader mounts /output; local runs override it

function main() {
  const out = resolve(outputDir);
  mkdirSync(out, { recursive: true });

  try {
    cpSync(resolve('game'), resolve(out, 'game'), {
      recursive: true,
      force: true,
      dereference: false,
      errorOnExist: false,
    });
  } catch {}

  try {
    cpSync(resolve('screenshots'), resolve(out, 'screenshots'), {
      recursive: true,
      force: true,
      dereference: false,
      errorOnExist: false,
    });
  } catch {}

  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: {
      max: 4,
      max_bytes: 262144,
    },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
}

main();
