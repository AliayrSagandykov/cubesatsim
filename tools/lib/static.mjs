// Static checks that need no browser: syntax of every module, duplicate class methods.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, SITE, ESBUILD, listFiles } from './paths.mjs';

export const projectModules = () =>
  ['site/js', 'tools', 'tests'].flatMap((d) => listFiles(path.join(ROOT, d), ['.js', '.mjs']));

export function syntaxProblems() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sim-syntax-'));
  try {
    execFileSync(
      ESBUILD(),
      [...projectModules(), `--outdir=${tmp}`, `--outbase=${ROOT}`, '--log-level=error', '--color=false'],
      { encoding: 'utf8', stdio: 'pipe' },
    );
    return [];
  } catch (e) {
    return String(e.stderr || e.message)
      .trim()
      .split('\n')
      .filter((l) => /ERROR|:\d+:\d+:/.test(l))
      .slice(0, 20);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
// a duplicate method name in a class silently overrides the earlier one (this once killed the music scheduler)
// Classes split over several files extend each other (engine/, ui/, world/, camera/): the same name in two links of such
// a chain is reported too. Not in actions/: there every type overrides the methods of Action on purpose.
export function duplicateMethods() {
  const out = [];
  const classes = new Map(); // name → { base, file, methods }
  for (const file of listFiles(path.join(SITE, 'js'), ['.js'])) {
    const seen = new Map();
    let cls = null;
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const c = line.match(/^(?:export )?(?:default )?class (\w+)(?: extends (\w+))?/);
      if (c) {
        cls = c[1];
        seen.clear();
        classes.set(cls, { base: c[2], file, methods: new Map() });
        continue;
      }
      if (/^}/.test(line)) cls = null;
      const m = cls && line.match(/^  (?:async |static |get |set )?(\w+)\(/);
      if (m && !/^(if|for|while|switch|return)$/.test(m[1])) {
        const k = (line.match(/^  (get|set) /)?.[1] || '') + m[1];
        if (seen.has(k)) out.push(`duplicate method ${cls}.${m[1]} in ${path.relative(ROOT, file)}`);
        seen.set(k, 1);
        classes.get(cls).methods.set(k, line);
      }
    }
  }
  for (const [name, c] of classes)
    for (let b = classes.get(c.base); b; b = classes.get(b.base))
      if (
        path.dirname(b.file) === path.dirname(c.file) &&
        b.file !== c.file &&
        path.basename(path.dirname(c.file)) !== 'actions'
      )
        for (const k of c.methods.keys())
          if (b.methods.has(k) && k !== 'constructor')
            out.push(
              `method ${name}.${k} (${path.relative(ROOT, c.file)}) hides the one in ${path.relative(ROOT, b.file)}`,
            );
  return out;
}
