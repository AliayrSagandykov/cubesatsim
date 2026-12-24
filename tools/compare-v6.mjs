// Compares the picture of the work with an older stand-alone build by numbers, not pixels: the first frame of every step
// and of every action, on a large window and on a phone. For changes of the interface that must leave the 3D view alone:
// a new top bar changes every pixel of `snap`, but may not move the camera or take a label away.
//   node tools/compare-v6.mjs                      v6 (../../sim/dist/…, or SIM_OLD, or --old=file.html) against dist/
//   node tools/compare-v6.mjs --only=board3        only steps with this in their id (a quick look; the full walk counts)      --level=easy|medium|hard
//   node tools/compare-v6.mjs --vp=1470x800,390x844   window sizes      --lang=ru       --shots=list  writes the names
//                                                  that differ to shots/v7_vs_v6/list.json;  --shots  then takes pictures
//                                                  old | new of the names in that file, also after a fix
//   node tools/compare-v6.mjs --ref=file.html      for a change of the layout (v8): the rect may move, so only this counts —
//                                                  in every work state the subject is at least 97 % as wide as in the
//                                                  reference (or as high, where it is limited in height), and the labels,
//                                                  rings and ghosts are the same
// Compared: camera, camera rect, projected box of the subject (2 % in size, 2 % of the window in position), labels with
// their texts, rings (number, size, animation), ghosts, highlighted parts, counter, task text, lists in the panel.
// The fake clock, the seed and the way through the steps are those of tools/snap.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, STANDALONE_FILE, SHOTS, parseArgs } from './lib/paths.mjs';
import { launch } from './lib/browser.mjs';

const args = parseArgs();
const OLD = path.resolve(
  args.ref || args.old || process.env.SIM_OLD || path.join(ROOT, '../../sim/dist/CubeSat_Assembly_Simulator.html'),
);
const NEW = path.resolve(args.new || STANDALONE_FILE);
for (const f of [OLD, NEW]) if (!fs.existsSync(f)) throw new Error(`no such build: ${f} (use --old=file.html)`);
const LEVEL = args.level || 'medium',
  LANG = args.lang || 'ru';
const VPS = String(args.vp || '1470x800,390x844')
  .split(',')
  .map((x) => x.split('x').map(Number))
  .map(([width, height]) => ({ width, height }));
const OUT = path.join(SHOTS, 'v7_vs_v6');
const SIZE = 0.02,
  POS = 0.02;

// runs in the page
function read() {
  const S = window.__sim,
    e = S.eng,
    st = e.stage,
    C = e.cam;
  S.renderOnce();
  const n1 = (x) => Math.round(x * 10) / 10;
  const R = (r) => r && [r.x, r.y, r.w, r.h].map(n1);
  const seen = (el) => {
    if (!el) return false;
    const c = getComputedStyle(el);
    return el.offsetParent !== null && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05;
  };
  const txt = (el) => (seen(el) ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const b = C.subjectNow();
  const p = b && C.projBox(b, false);
  const still = document.getElementById('cmpStill'); // our own "no animation" sheet, away while animations are read
  still.disabled = true;
  const marks = [...e.overlay.items.values()].filter((i) => i.sx != null && seen(i.el));
  const rings = [],
    labels = [];
  for (const i of marks) {
    const c = getComputedStyle(i.el, '::before');
    if (c.content !== 'none' && c.display !== 'none' && parseFloat(c.width) > 0)
      rings.push({ id: i.id, d: n1(parseFloat(c.width)), anim: c.animationName, op: +c.opacity, cls: i.el.className });
    const s = i.el.querySelector('span');
    if (s && seen(s) && s.textContent) labels.push(`${i.id}: ${s.textContent}`);
  }
  still.disabled = false;
  const ghosts = [],
    glow = [];
  const M = e.ghostMat;
  st.scene.traverseVisible((o) => {
    for (const m of [o.material].flat().filter(Boolean)) {
      if (
        m.depthWrite === false &&
        m.transparent &&
        [M?.color?.getHex(), 0x5bcbff, 0xffe36a].includes(m.color?.getHex())
      )
        ghosts.push(`${o.name || o.type} ${n1(m.opacity * 10)}`);
      else if (m.emissive?.getHex() && (m.emissiveIntensity ?? 1) > 0)
        glow.push(`${o.name || o.type}#${m.emissive.getHexString()}`);
    }
  });
  const F = st.free;
  return {
    beat: e.beat,
    cam: st.camera.position.toArray().map(n1),
    target: st.controls.target.toArray().map(n1),
    zoom: n1(C.workZoom || 1),
    rect: R(F),
    fit: R(st.fit),
    box: p && [p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0].map(n1),
    labels: labels.sort(),
    rings: rings.sort((a, b) => (a.id < b.id ? -1 : 1)),
    ghosts: ghosts.sort(),
    glow: glow.sort(),
    text: {
      task: txt(document.querySelector('#coach .c-obj-t')),
      count: txt(document.querySelector('#coach .c-obj-n')),
      line: txt(document.querySelector('#coach .c-text')),
      panel: txt(document.querySelector('#actPanel')),
      tray: txt(document.querySelector('#tray')),
      tools: [...document.querySelectorAll('.tool:not([hidden])')]
        .filter(seen)
        .map((x) => x.dataset.tool || x.id || x.getAttribute('aria-label'))
        .join(' '),
    },
    zones: Object.fromEntries(Object.entries(e.ui.L?.zones || {}).map(([k, r]) => [k, R(r)])),
  };
}

async function walk(browser, file, vp, tag, wanted) {
  const mob = vp.width < 700;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
  await ctx.addInitScript(() => {
    let s = 1;
    Math.random = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    window.__seed = (n) => {
      s = (n % 2147483646) + 1;
    };
  });
  const p = await ctx.newPage();
  await p.clock.install({ time: 0 });
  await p.goto(`${pathToFileURL(file).href}?test=1&lang=${LANG}&level=${LEVEL}`);
  await p.waitForFunction('window.__sim && window.__sim.steps', null, { timeout: 90000 });
  await p.clock.pauseAt(600000);
  await p.clock.runFor(1500);
  await p.evaluate(() => {
    const s = document.createElement('style');
    s.id = 'cmpStill';
    s.textContent =
      '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
    document.head.appendChild(s);
  });
  const seed = (name) =>
    p.evaluate((n) => {
      let h = 7;
      for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 2147483646;
      window.__seed(h);
    }, name);
  const out = new Map();
  const take = async (name) => {
    out.set(name, await p.evaluate(read));
    if (wanted?.has(`${vp.width}|${name}`))
      await p.screenshot({ path: path.join(OUT, `${vp.width}_${name}.${tag}.png`) });
  };
  await p.evaluate(() => {
    window.__sim.eng.listenTest = true; // see below
    window.__sim.startGuided(true);
    window.__sim.eng.listenTest = false;
  });
  const ids = await p.evaluate(() => window.__sim.steps.map((x) => x.id));
  for (const [i, id] of ids.entries()) {
    if (args.only && !id.includes(args.only)) continue;
    const n = String(i).padStart(2, '0');
    await seed(id);
    const here = await p.evaluate(
      ([x, i]) => {
        window.__sim.eng.listenTest = true; // v6: the opening line as in real play, not yet "heard" (its buttons came later)
        window.__sim.eng.state.heard = {};
        if (window.__sim.state.stepId !== x || i) window.__sim.goto(x); // the new game stands in the first step already
        window.__sim.eng.listenTest = false;
        return window.__sim.state.stepId === x;
      },
      [id, i],
    );
    if (!here) continue;
    await p.clock.runFor(400);
    await take(`${n}_${id}`);
    const seenActs = new Set();
    for (let k = 0; k < 24; k++) {
      const at = await p.evaluate(() => {
        const S = window.__sim;
        for (let g = 0; g < 30 && S.beat() === 'say'; g++) S.advance();
        const a = S.action();
        return { id: S.state.stepId, done: S.state.stepDone, act: a?.d ? a.d.type + '-' + a.d.id : null };
      });
      if (at.id !== id || at.done || !at.act) break;
      if (!seenActs.has(at.act)) {
        seenActs.add(at.act);
        await seed(id + at.act);
        await p.clock.runFor(2000);
        await take(`${n}_${id}_${String(seenActs.size).padStart(2, '0')}_${at.act}`);
      }
      await p.evaluate(() => window.__sim.completeAction());
      await p.clock.runFor(300);
    }
  }
  await ctx.close();
  return out;
}

const list = (a, b) => {
  const gone = a.filter((x) => !b.includes(x)),
    more = b.filter((x) => !a.includes(x));
  return gone.length || more.length || a.length !== b.length
    ? `${a.length} → ${b.length}${gone.length ? ` gone [${gone.join(', ')}]` : ''}${more.length ? ` new [${more.join(', ')}]` : ''}`
    : '';
};
const ratios = [];
// --ref: what may not get smaller or go away when the areas around the model are laid out anew
function compareRef(a, b, vp, name) {
  const main = [],
    also = [];
  if (!a || !b) return { main: ['state missing in one build'], also };
  for (const k of ['labels', 'ghosts']) {
    const x = list(a[k], b[k]);
    if (x) main.push(`${k} ${x}`);
  }
  const ids = (s) => s.rings.map((q) => q.id);
  const x = list(ids(a), ids(b));
  if (x) main.push(`rings ${x}`);
  if (a.beat === 'do' && b.beat === 'do' && a.box && b.box) {
    const k = Math.max(b.box[2] / a.box[2], b.box[3] / a.box[3]);
    ratios.push([k, `${vp.width}|${name}`]);
    if (k < 0.97) main.push(`size ${a.box[2]}×${a.box[3]} → ${b.box[2]}×${b.box[3]} (${((k - 1) * 100).toFixed(1)} %)`);
    also.push(`rect ${a.rect} → ${b.rect}`);
  }
  return { main, also };
}
function compare(a, b, vp) {
  const main = [], // must be equal
    also = []; // reported, to be judged
  if (!b || !a) return { main: [a ? 'state missing in the new build' : 'state missing in the old build'], also };
  if (a.beat !== b.beat) also.push(`beat ${a.beat} → ${b.beat}`);
  if (a.box && b.box) {
    const s = Math.max(Math.abs(b.box[2] / a.box[2] - 1), Math.abs(b.box[3] / a.box[3] - 1));
    const c = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
    const [ax, ay] = c(a.box),
      [bx, by] = c(b.box);
    if (s > SIZE)
      main.push(
        `size ${a.box[2]}×${a.box[3]} → ${b.box[2]}×${b.box[3]} (${((b.box[2] / a.box[2] - 1) * 100).toFixed(1)} %)`,
      );
    if (Math.abs(bx - ax) / vp.width > POS || Math.abs(by - ay) / vp.height > POS)
      main.push(`moved by ${(bx - ax).toFixed(0)}, ${(by - ay).toFixed(0)} px`);
  } else if (!!a.box !== !!b.box) main.push('no subject box in one build');
  const l = list(a.labels, b.labels);
  if (l) main.push(`labels ${l}`);
  const g = list(a.ghosts, b.ghosts);
  if (g) main.push(`ghosts ${g}`);
  const r = list(
    a.rings.map((x) => x.id),
    b.rings.map((x) => x.id),
  );
  if (r) main.push(`rings ${r}`);
  for (const x of a.rings) {
    const y = b.rings.find((z) => z.id === x.id);
    if (!y) continue;
    if (Math.abs(x.d - y.d) > 1) also.push(`ring ${x.id} ⌀ ${x.d} → ${y.d}`);
    if (x.anim !== y.anim) also.push(`ring ${x.id} animation ${x.anim} → ${y.anim}`);
    if (Math.abs(x.op - y.op) > 0.05) also.push(`ring ${x.id} opacity ${x.op} → ${y.op}`);
    if (x.cls !== y.cls) also.push(`ring ${x.id} class "${x.cls}" → "${y.cls}"`);
  }
  if (JSON.stringify(a.rect) !== JSON.stringify(b.rect)) also.push(`rect ${a.rect} → ${b.rect}`);
  if (JSON.stringify(a.fit) !== JSON.stringify(b.fit)) also.push(`fit ${a.fit} → ${b.fit}`);
  const h = list(a.glow, b.glow);
  if (h) also.push(`highlighted ${h}`);
  for (const k of Object.keys(a.text)) if (a.text[k] !== b.text[k]) also.push(`${k} «${a.text[k]}» → «${b.text[k]}»`);
  return { main, also };
}

// differences that are explained; the list stays short, each with its reason (printed as "wanted")
const WANTED = [
  [
    /^00_intro-welcome/,
    /^(size|moved)/,
    'test mode only: v6 shows ▸ under the very first line at once and reserves room for it; in real play it did not (camera rect 499 px high in v6, 505 in v7 at 390×844)',
  ],
  [
    /_(intro-safety|wrap-power)$/,
    /^(size|moved)/,
    'v7 §8 no. 6: the opening dialogue comes before the safety cards / the question (v6 laid the screen out for them and spoke behind)',
  ],
  [
    /_(intro-safety_01_safety-rules|wrap-power_01_predict-predict)$/,
    /^(size|moved)/,
    'v7 §4: when a question or a safety card opens, the dimmed picture behind it stays as it was',
  ],
  [
    /_(place-caps|place-lora|frame-gps_02_place-place)$/,
    /^(size|labels 1 → 2 new)/,
    'v7 §7: v6 fitted the part while the coach was asking, in the rect of the dialogue, and kept that size (76–83 % of the work rect); now 80 % as the camera rule says',
  ],
];
const listFile = path.join(OUT, 'list.json');
let wanted = null;
if (args.shots) {
  fs.mkdirSync(OUT, { recursive: true });
  if (fs.existsSync(listFile) && args.shots !== 'list') wanted = new Set(JSON.parse(fs.readFileSync(listFile, 'utf8')));
}
const browser = await launch();
let bad = 0,
  wanted7 = 0,
  states = 0;
const found = [],
  full = {};
for (const vp of VPS) {
  const [a, b] = await Promise.all([walk(browser, OLD, vp, 'v6', wanted), walk(browser, NEW, vp, 'v7', wanted)]);
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    states++;
    let { main, also } = (args.ref ? compareRef : compare)(a.get(name), b.get(name), vp, name);
    const why = !args.ref && WANTED.find(([n, w]) => n.test(name) && main.length && main.every((x) => w.test(x)));
    if (why) {
      wanted7++;
      console.log(`wanted ${vp.width}×${vp.height} ${name}: ${main.join('; ')}\n        = ${why[2]}`);
      main = [];
    }
    if (main.length) {
      bad++;
      found.push(`${vp.width}|${name}`);
    }
    if (main.length || (also.length && !args.quiet))
      console.log(
        `${main.length ? 'DIFF ' : '     '}${vp.width}×${vp.height} ${name}\n${[...main.map((x) => '        * ' + x), ...(args.quiet ? [] : also.map((x) => '          ' + x))].join('\n')}`,
      );
    full[`${vp.width}|${name}`] = { old: a.get(name), new: b.get(name), main, also };
  }
}
if (args.json) fs.writeFileSync(path.resolve(String(args.json)), JSON.stringify(full));
// pictures side by side
if (args.shots && !wanted) {
  fs.writeFileSync(listFile, JSON.stringify(found, null, 1));
  console.log(`${found.length} names → ${listFile}; run again with --shots for the pictures`);
} else if (args.shots) {
  const page = await browser.newPage();
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.v6.png'))) {
    const n = f.slice(0, -7);
    const b64 = (t) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, `${n}.${t}.png`)).toString('base64');
    if (!fs.existsSync(path.join(OUT, `${n}.v7.png`))) continue;
    const w = +n.split('_')[0],
      h = VPS.find((v) => v.width === w)?.height || 800;
    await page.setViewportSize({ width: 2 * w + 8, height: h });
    await page.setContent(
      `<body style="margin:0;display:flex;gap:8px;background:#fff"><img src="${b64('v6')}"><img src="${b64('v7')}">`,
    );
    await page.screenshot({
      path: path.join(OUT, `${n}${args.shots === true ? '' : '.' + args.shots}.jpg`),
      type: 'jpeg',
      quality: 82,
    });
    for (const t of ['v6', 'v7']) fs.rmSync(path.join(OUT, `${n}.${t}.png`));
  }
}
await browser.close();
if (ratios.length) {
  ratios.sort((x, y) => x[0] - y[0]);
  const pc = (i) => `${(ratios[i][0] * 100).toFixed(1)} %`;
  console.log(
    `size of the subject in ${ratios.length} work states, new : reference — smallest ${pc(0)} (${ratios[0][1]}), median ${pc(ratios.length >> 1)}, largest ${pc(ratios.length - 1)}`,
  );
}
console.log(
  `${states} states compared (${VPS.map((v) => v.width + '×' + v.height).join(', ')}, ${LEVEL}, ${LANG}): ${bad} differ, ${wanted7} wanted`,
);
process.exit(bad ? 1 : 0);
