// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 };

function countTree(folder: string): number {
  let count = 0;
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    const info = lstatSync(path);
    if (!info.isFile() && !info.isDirectory()) throw new Error(`${path}: only regular files and directories are allowed`);
    count++;
    if (info.isDirectory()) count += countTree(path);
  }
  return count;
}

function directoryBytes(folder: string): number {
  return readdirSync(folder).reduce((total, name) => {
    const path = join(folder, name);
    const info = lstatSync(path);
    if (!info.isFile() && !info.isDirectory()) throw new Error(`${path}: only regular files and directories are allowed`);
    return total + (info.isDirectory() ? directoryBytes(path) : info.size);
  }, 0);
}

try {
  const app = join(here, 'app');
  const shots = join(here, 'screenshots');
  if (!existsSync(join(app, 'index.html')) || !statSync(join(app, 'index.html')).isFile()) throw new Error('app/index.html is missing or is not a regular file');
  if (!existsSync(shots) || !statSync(shots).isDirectory()) throw new Error('screenshots/ is missing');
  const entries = countTree(app);
  const bytes = directoryBytes(app);
  if (entries > caps.app_max_files) throw new Error(`app/ exceeds ${caps.app_max_files} files and directories (${entries})`);
  if (bytes > caps.app_max_bytes) throw new Error(`app/ exceeds ${caps.app_max_bytes} bytes (${bytes})`);
  const imageFiles = readdirSync(shots).filter(name => !name.startsWith('.') && /\.(png|jpe?g)$/i.test(name));
  if (imageFiles.length < 3 || imageFiles.length > caps.screenshots.max) throw new Error(`screenshots/ must contain 3 or 4 PNG/JPEG images; found ${imageFiles.length}`);
  for (const name of imageFiles) {
    const shot = join(shots, name);
    const info = lstatSync(shot);
    if (!info.isFile()) throw new Error(`${name} is not a regular screenshot file`);
    if (info.size > caps.screenshots.max_bytes) throw new Error(`${name} exceeds ${caps.screenshots.max_bytes} bytes (${info.size})`);
  }
  mkdirSync(out, { recursive: true });
  rmSync(join(out, 'app'), { recursive: true, force: true });
  rmSync(join(out, 'screenshots'), { recursive: true, force: true });
  cpSync(app, join(out, 'app'), { recursive: true });
  cpSync(shots, join(out, 'screenshots'), { recursive: true });
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Created ${join(out, 'dossier.json')} (${dossier.length} bytes); app/ ${entries} entries, ${bytes} bytes; screenshots ${imageFiles.length}`);
} catch (error) {
  console.error(`make.fun entry build failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
