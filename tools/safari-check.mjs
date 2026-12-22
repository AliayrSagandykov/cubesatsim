// v5 §5: static scan of site/ and the stand-alone file for constructs that break or misbehave in Safari 14/15.
import fs from 'fs';
import path from 'path';
import { ROOT, STANDALONE_FILE } from './lib/paths.mjs';
const problems = [];
const files = (d, ext) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? e.name === 'vendor'
          ? []
          : files(path.join(d, e.name), ext)
        : ext.some((x) => e.name.endsWith(x))
          ? [path.join(d, e.name)]
          : [],
    );
const JS_RISK = [
  [/\.at\(-?\d/, 'Array.prototype.at'],
  [/\.findLast(Index)?\(/, 'findLast'],
  [/structuredClone\(/, 'structuredClone'],
  [/Object\.hasOwn\(/, 'Object.hasOwn'],
  [/\(\?<[=!]/, 'regex look-behind'],
  [/^await\s/m, 'top-level await'],
  [/\.toSorted\(|\.toReversed\(|\.with\(\d/, 'ES2023 array copies'],
];
function checkCSS(css, where) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/:has\(/.test(noComments)) problems.push(where + ': :has() selector');
  if (/align-items:\s*safe|justify-content:\s*safe/.test(noComments)) problems.push(where + ': safe alignment');
  if (/\{[^{}]*&[\w.:#\[ >]/.test(noComments)) problems.push(where + ': CSS nesting');
  for (const m of noComments.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const [, sel, body] = m;
    const decl = body.split(';').map((d) => d.trim());
    const has = (p) => decl.some((d) => d.startsWith(p + ':'));
    if (has('backdrop-filter') && !has('-webkit-backdrop-filter'))
      problems.push(where + ': backdrop-filter without -webkit- in ' + sel.trim().slice(0, 60));
    if (has('user-select') && !has('-webkit-user-select'))
      problems.push(where + ': user-select without -webkit- in ' + sel.trim().slice(0, 60));
    if ((has('mask') || has('mask-image')) && !has('-webkit-mask') && !has('-webkit-mask-image'))
      problems.push(where + ': mask without -webkit- in ' + sel.trim().slice(0, 60));
    if (has('inset')) problems.push(where + ': inset shorthand in ' + sel.trim().slice(0, 60));
    if (
      decl.some((d) => /^(height|min-height|max-height):.*\b\d+(dvh|svh|lvh)/.test(d)) &&
      !decl.some((d) => /^(height|min-height|max-height):.*\b\d+(vh|%|px)/.test(d))
    )
      problems.push(where + ': dvh without fallback in ' + sel.trim().slice(0, 60));
    if (/color-mix\(/.test(body) && !/@supports/.test(noComments.slice(Math.max(0, m.index - 80), m.index)))
      problems.push(where + ': color-mix without @supports in ' + sel.trim().slice(0, 60));
    // CSS transforms on SVG children need transform-box: fill-box (Safari resolves origins differently otherwise)
    if (
      /(^|[\s>])(svg\s+\S+|path|g|circle|rect|ellipse|line|polyline)(\.[\w-]+)*\s*$/.test(
        sel.trim().split(',').pop(),
      ) &&
      (has('transform') || /animation/.test(body)) &&
      !has('transform-box')
    )
      problems.push(where + ': transform on SVG child without transform-box in ' + sel.trim().slice(0, 60));
  }
}
for (const f of files(path.join(ROOT, 'site/css'), ['.css']))
  checkCSS(fs.readFileSync(f, 'utf8'), path.relative(ROOT, f));
for (const f of files(path.join(ROOT, 'site/js'), ['.js'])) {
  const src = fs.readFileSync(f, 'utf8');
  for (const [re, n] of JS_RISK) if (re.test(src)) problems.push(path.relative(ROOT, f) + ': ' + n);
}
const aud = fs.readFileSync(path.join(ROOT, 'site/js/audio.js'), 'utf8');
if (!/webkitAudioContext/.test(aud)) problems.push('audio.js: no webkitAudioContext fallback');
if (!/pointerdown/.test(fs.readFileSync(path.join(ROOT, 'site/js/engine/input.js'), 'utf8')))
  problems.push('engine/input.js: no pointer events');
const dist = STANDALONE_FILE;
if (fs.existsSync(dist)) {
  const html = fs.readFileSync(dist, 'utf8');
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))
    checkCSS(m[1].replace(/url\(data:[^)]*\)/g, 'url()'), 'dist <style>');
  const js = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  for (const [re, n] of JS_RISK.filter(([, n]) => n !== 'top-level await'))
    if (re.test(js)) problems.push('dist bundle: ' + n);
  if (/<script type="importmap"/.test(html)) problems.push('dist: import map (Safari < 16.4)');
  if (/<script[^>]*type="module"/.test(html)) problems.push('dist: module script');
}
console.log('safari static check: ' + (problems.length ? problems.length + ' problems' : 'clean'));
for (const p of problems) console.log('  ' + p);
process.exitCode = problems.length ? 1 : 0;
