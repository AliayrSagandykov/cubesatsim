// Builds dist/CubeSat_Assembly_Simulator.html — one self-contained file (opens from file:// with no network).
// esbuild bundles site/js (incl. three r170 and OrbitControls) into an IIFE; CSS, fonts (base64) and pack.json are inlined.
//   node tools/build-standalone.mjs
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

import { SITE, DIST, ESBUILD } from './lib/paths.mjs';
fs.mkdirSync(DIST, { recursive: true });

// 1. bundle JS
const tmpJs = path.join(DIST, '.bundle.js');
execFileSync(
  ESBUILD(),
  [
    path.join(SITE, 'js/main.js'),
    '--bundle',
    '--format=iife',
    '--target=es2020,safari14.1,chrome90,firefox90',
    '--minify',
    `--alias:three=${path.join(SITE, 'vendor/three.module.min.js')}`,
    '--legal-comments=none',
    `--outfile=${tmpJs}`,
    '--log-level=warning',
  ],
  { stdio: 'inherit' },
);
let js = fs.readFileSync(tmpJs, 'utf8');
fs.unlinkSync(tmpJs);

// 2. CSS with fonts inlined
const LINK = /<link rel="stylesheet" href="\.\/(css\/[^"]+)">\s*/g; // the files and their order: index.html
const sheets = [...fs.readFileSync(path.join(SITE, 'index.html'), 'utf8').matchAll(LINK)].map((m) => m[1]);
let css = sheets.map((f) => fs.readFileSync(path.join(SITE, f), 'utf8')).join('\n');
css = css.replace(
  /url\(\.\.\/fonts\/([^)]+)\)/g,
  (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(SITE, 'fonts', f)).toString('base64')})`,
);

// 3. CAD pack
const pack = fs.readFileSync(path.join(SITE, 'assets/pack.json'), 'utf8');
JSON.parse(pack); // validate
// 3b. voice clip manifest (key|lang[|level] → file); clips themselves are referenced relative to ./audio/
const voice = fs.readFileSync(path.join(SITE, 'audio/manifest.json'), 'utf8');
JSON.parse(voice);

// 4. HTML
let html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
let first = true;
html = html.replace(LINK, () => {
  const s = first ? `<style>\n${css}\n</style>\n` : '';
  first = false;
  return s;
});
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, '');
html = html.replace(
  /<script type="module" src="\.\/js\/main\.js"><\/script>/,
  () =>
    `<script>window.__WSO_PACK__=${esc(pack.trim())};window.__WSO_VOICE__=Object.assign(${esc(voice.trim())},window.__WSO_VOICE__||{});</script>\n<script>\n${esc(js)}\n</script>`,
);
const out = path.join(DIST, 'CubeSat_Assembly_Simulator.html');
fs.writeFileSync(out, html);
console.log('wrote', out, (fs.statSync(out).size / 1048576).toFixed(2), 'MB');
