import {cp, mkdir, rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

const build = spawnSync(process.execPath, ['scripts/build.js'], {stdio: 'inherit'});
if (build.status !== 0) process.exit(build.status ?? 1);

const out = 'public';
await rm(out, {recursive: true, force: true});
await mkdir(out, {recursive: true});

const entries = [
  'index.html',
  'about',
  'contact',
  'pricing',
  'portfolio',
  'services',
  'themes',
  'otherwhere',
  'worlds',
  'field-notes',
  'assets',
  'vendor',
  'downloads',
  'style.css',
  'editorial.css',
  'agency.css',
  'app.js',
  'gpu.js',
  'robots.txt',
];

for (const entry of entries) {
  await cp(entry, `${out}/${entry}`, {recursive: true});
}

console.log('Static output ready in public/');
