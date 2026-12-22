// Text lookup: current language, difficulty level, fallback from key@level to key. No texts here — they are in strings/<area>.js
// (key → [kk, ru, en]). Must not know anything about steps, UI or the 3D scene.
// To change a text: strings/. To add a language: LANGS here and a value in every key.
import { STR } from './strings/index.js';
export { STR };
export const LANGS = ['kk', 'ru', 'en'];
const I = { kk: 0, ru: 1, en: 2 };

let lang = 'ru';
let level = 'medium'; // difficulty: strings resolve key@easy / key@hard → key, so only lines that differ need variants
export const LEVELS = ['easy', 'medium', 'hard'];
const missing = new Set();
export function setLang(l) {
  if (LANGS.includes(l)) lang = l;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
export function getLang() {
  return lang;
}
export function setLevel(l) {
  if (LEVELS.includes(l)) level = l;
}
export function getLevel() {
  return level;
}
export function resolveKey(key, lv = level) {
  return STR[key + '@' + lv] ? key + '@' + lv : key;
}
export function has(key) {
  return key in STR || key + '@' + level in STR;
}
export function keysWithPrefix(p) {
  return Object.keys(STR).filter((k) => k.startsWith(p));
}
export function t(key, vars) {
  const e = STR[resolveKey(key)];
  if (!e) {
    if (!missing.has(key)) {
      missing.add(key);
      console.error('missing i18n key: ' + key);
    }
    return key;
  }
  let s = e[I[lang]];
  if (s === undefined || s === '') {
    console.error('missing i18n text: ' + key + ' [' + lang + ']');
    s = e[1];
  }
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', v);
  return s;
}
export function tIn(key, lv, lg, vars) {
  const pl = level,
    pg = lang;
  level = lv;
  lang = lg;
  try {
    return t(key, vars);
  } finally {
    level = pl;
    lang = pg;
  }
}
export function tAll(key) {
  const e = STR[key];
  return e ? e.slice() : [key, key, key];
}
export function missingKeys() {
  return [...missing];
}
