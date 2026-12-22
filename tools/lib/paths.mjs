// Where things are. Every tool and test takes its paths from here; nothing in this project knows the machine it runs on.
// Node packages come from ./node_modules (npm install); a globally prepared copy is used only when they are absent.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SITE = path.join(ROOT, 'site');
export const DIST = path.join(ROOT, 'dist');
export const SHOTS = path.join(ROOT, 'shots');
export const SNAP = path.join(ROOT, 'snap');
export const PORT = Number(process.env.SIM_PORT || 8765);
export const STANDALONE_FILE = path.join(DIST, 'CubeSat_Assembly_Simulator.html');
export const STANDALONE = pathToFileURL(STANDALONE_FILE).href;
export const SERVER = `http://localhost:${PORT}/site/index.html`;

const FALLBACK = process.env.SIM_NODE_MODULES || '/opt/npm-tools/node_modules';
export function packageDir(name) {
  for (const base of [path.join(ROOT, 'node_modules'), FALLBACK])
    if (fs.existsSync(path.join(base, name, 'package.json'))) return path.join(base, name);
  throw new Error(`package "${name}" is not installed — run "npm install" in ${ROOT}`);
}
export const ESBUILD = () => path.join(packageDir('esbuild'), 'bin', 'esbuild');
export const playwright = async () => import(pathToFileURL(path.join(packageDir('playwright'), 'index.mjs')).href);

// "--key=value --flag" → { key: 'value', flag: true }
export const parseArgs = (argv = process.argv.slice(2)) =>
  Object.fromEntries(
    argv
      .filter((a) => a.startsWith('--'))
      .map((a) => {
        const [k, ...v] = a.slice(2).split('=');
        return [k, v.length ? v.join('=') : true];
      }),
  );
// every file under `dir` with one of the extensions, vendor code excluded
export const listFiles = (dir, exts) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? ['vendor', 'node_modules'].includes(e.name)
          ? []
          : listFiles(path.join(dir, e.name), exts)
        : exts.some((x) => e.name.endsWith(x))
          ? [path.join(dir, e.name)]
          : [],
    )
    .sort();
